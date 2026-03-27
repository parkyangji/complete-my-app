export function createUniqueKey(content : string, index : number) : string {
  return `${content}_${index};`
}