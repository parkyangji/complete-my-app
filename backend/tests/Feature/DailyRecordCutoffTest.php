<?php

namespace Tests\Feature;

use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DailyRecordCutoffTest extends TestCase
{
    use RefreshDatabase;

    private function startDay(string $cutoff = '03:00:00'): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-02 12:00:00'));
        $this->actingAs(User::factory()->create(['day_ends_at' => $cutoff]));
        $this->saveGoals();
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'low'])
            ->assertOk()->assertJsonPath('data.success', true);
    }

    private function saveGoals(string $title = '물 마시기'): void
    {
        $goals = collect(['low', 'mid', 'high'])->mapWithKeys(fn ($level) => [
            $level => [['id' => $level, 'content' => $title]],
        ])->all();
        $this->postJson('/api/user_goals_store', $goals)
            ->assertOk()->assertJsonPath('data.success', true);
    }

    public function test_guest_cannot_query_current_day(): void
    {
        $this->getJson('/api/get_current_daily_goals')->assertUnauthorized();
    }

    public static function boundaryTimes(): array
    {
        return [
            '자정 직전' => ['2026-12-02 23:59:59', true],
            '자정' => ['2026-12-03 00:00:00', true],
            '마감 직전' => ['2026-12-03 02:59:59', true],
            '마감 정각' => ['2026-12-03 03:00:00', false],
            '마감 이후' => ['2026-12-03 03:00:01', false],
        ];
    }

    #[DataProvider('boundaryTimes')]
    public function test_home_and_completion_use_the_same_cutoff(string $time, bool $canComplete): void
    {
        $this->startDay();
        $record = DailyRecord::firstOrFail();
        $this->travelTo(CarbonImmutable::parse($time));
        $summary = $this->getJson('/api/get_current_daily_goals')->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', $canComplete ? 'low' : null)
            ->assertJsonPath('data.content.record_date', $canComplete ? '2026-12-02' : null)
            ->assertJsonPath('data.content.current_record_date', $canComplete ? '2026-12-02' : '2026-12-03');
        if ($canComplete) {
            $this->assertSame(
                $summary->json('data.content.scheduled_day_ends_at'),
                $summary->json('data.content.current_day_ends_at')
            );
        }
        $response = $this->postJson('/api/set_daily_goal_record', [
            'condition_type' => 'low', 'goal_title' => '물 마시기',
        ]);
        if ($canComplete) {
            $response->assertOk()->assertJsonPath('data.content.is_success', true);
            $this->assertTrue($record->fresh()->is_success);
            $this->assertSame('2026-12-02', $record->fresh()->record_date->toDateString());
        } else {
            $response->assertStatus(409);
            $this->assertFalse($record->fresh()->is_success);
            $this->assertDatabaseCount('daily_record_goals', 0);
        }
    }

    public function test_new_day_starts_at_cutoff_and_calendar_keeps_requested_date(): void
    {
        $this->startDay();
        $this->travelTo(CarbonImmutable::parse('2026-12-03 03:00:00'));
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'mid'])
            ->assertOk()->assertJsonPath('data.success', true);
        $this->assertSame('2026-12-03', DailyRecord::latest('id')->first()->record_date->toDateString());
        $this->postJson('/api/get_daily_goals', ['record_date' => '2026-12-02'])
            ->assertOk()->assertJsonPath('data.content.selected_today_condition', 'low');
        $this->getJson('/api/get_current_daily_goals')
            ->assertOk()->assertJsonPath('data.content.selected_today_condition', 'mid');
    }

    public function test_first_condition_before_cutoff_belongs_to_previous_date(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-03 01:00:00'));
        $this->actingAs(User::factory()->create(['day_ends_at' => '03:00:00']));
        $this->saveGoals();
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'low'])->assertOk();
        $record = DailyRecord::firstOrFail();
        $this->assertSame('2026-12-02', $record->record_date->toDateString());
        $this->assertSame('2026-12-03 03:00:00', $record->scheduled_day_ends_at->toDateTimeString());
    }

    public function test_goal_reset_and_reselection_keep_saved_cutoff_after_settings_change(): void
    {
        $this->startDay();
        $original = DailyRecord::firstOrFail();
        $this->travelTo(CarbonImmutable::parse('2026-12-03 01:30:00'));
        $this->postJson('/api/set_user_day_ends_at', ['day_ends_at' => '01:00:00'])->assertOk();
        $this->saveGoals('산책하기');
        $this->assertSame(RecordStatusType::RESET, $original->fresh()->record_status);
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'low'])->assertOk();
        $replacement = DailyRecord::latest('id')->first();
        $this->assertSame('2026-12-02', $replacement->record_date->toDateString());
        $this->assertSame('2026-12-03 03:00:00', $replacement->scheduled_day_ends_at->toDateTimeString());
        $this->travelTo(CarbonImmutable::parse('2026-12-03 03:00:00'));
        $this->getJson('/api/get_current_daily_goals')
            ->assertOk()->assertJsonPath('data.content.selected_today_condition', null);
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'low'])->assertOk();
        $this->assertSame('2026-12-04 01:00:00', DailyRecord::latest('id')->first()->scheduled_day_ends_at->toDateTimeString());
    }

    public function test_later_setting_does_not_reopen_an_expired_day(): void
    {
        $this->startDay('01:00:00');
        $this->travelTo(CarbonImmutable::parse('2026-12-03 00:30:00'));
        $this->postJson('/api/set_user_day_ends_at', ['day_ends_at' => '03:00:00'])->assertOk();
        $this->travelTo(CarbonImmutable::parse('2026-12-03 01:00:00'));
        $this->getJson('/api/get_current_daily_goals')
            ->assertOk()->assertJsonPath('data.content.selected_today_condition', null);
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'mid'])->assertOk();
        $this->assertSame('2026-12-03', DailyRecord::latest('id')->first()->record_date->toDateString());
    }

    public function test_completed_record_survives_goal_reset_until_saved_cutoff(): void
    {
        $this->startDay();
        $this->postJson('/api/set_daily_goal_record', ['condition_type' => 'low', 'goal_title' => '물 마시기'])
            ->assertOk()->assertJsonPath('data.content.is_success', true);
        $this->travelTo(CarbonImmutable::parse('2026-12-03 02:00:00'));
        $this->saveGoals('산책하기');
        $this->getJson('/api/get_current_daily_goals')
            ->assertOk()->assertJsonPath('data.content.is_success', true)
            ->assertJsonPath('data.content.user_goals.0.goal_title', '물 마시기');
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'mid'])->assertStatus(409);
        $this->assertDatabaseCount('daily_records', 1);
    }

    public function test_midnight_cutoff_and_empty_day_return_next_refresh_time(): void
    {
        $this->startDay('00:00:00');
        $this->travelTo(CarbonImmutable::parse('2026-12-03 00:00:00'));
        $summary = $this->getJson('/api/get_current_daily_goals')->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', null);
        $summary->assertJsonPath('data.content.record_date', null)
            ->assertJsonPath('data.content.scheduled_day_ends_at', null)
            ->assertJsonPath('data.content.current_record_date', '2026-12-03');
        $deadline = CarbonImmutable::parse($summary->json('data.content.current_day_ends_at'));
        $this->assertTrue($deadline->equalTo(now()->addDay()));
    }
}
