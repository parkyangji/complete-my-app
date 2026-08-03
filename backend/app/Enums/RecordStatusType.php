<?php

namespace App\Enums;

enum RecordStatusType: string
{
    case ACTIVE = 'active'; // 현재 진행 중인 기록
    case RESET = 'reset'; // 목표 변경 등으로 중간 종료된 기록  
    case CLOSED = 'closed'; // 사용자가 성공적으로 하루 마감을 완료한 기록

}
