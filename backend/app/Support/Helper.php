<?php

namespace App\Support;

class Helper {
  public static function getNowDate() {
    return now()->toDateString();
  }
}