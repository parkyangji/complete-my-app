export function createUniqueKey(content : string, index : number) : string {
  return `${content}_${index};`
}

export function formatToMeridiemTime(time : string) : string {
  const [hourString, minuteString] = time.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return "";
  }

  const meridiem = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 || 12;
  const displayMinute = minute.toString().padStart(2, "0");

  return `${meridiem} ${displayHour}:${displayMinute}`;
}

export function formatDateToMeridiemDateTime(date : string) : string {
  const serverDate = new Date(date);

  if (Number.isNaN(serverDate.getTime())) {
    return "";
  }

  const year = serverDate.getFullYear();
  const month = String(serverDate.getMonth() + 1).padStart(2, "0");
  const day = String(serverDate.getDate()).padStart(2, "0");
  const hour = serverDate.getHours();
  const minute = serverDate.getMinutes();
  const meridiem = hour < 12 ? "AM" : "PM";
  const displayHour = hour === 0 ? 0 : hour > 12 ? hour - 12 : hour;
  const displayHourString = String(displayHour).padStart(2, "0");
  const displayMinute = String(minute).padStart(2, "0");

  return `${year}.${month}.${day} ${meridiem} ${displayHourString}:${displayMinute}`;
}
