<?php

namespace App\Enums;

enum RecordStatusType: string
{
    case ACTIVE = 'active'; // 현재 진행 중인 기록
    case RESET = 'reset'; // 목표 변경 등으로 중간 종료된 기록  
    case CLOSED = 'closed'; // 하루의 목표 달성 또는 실패로 종료된 기록

}
