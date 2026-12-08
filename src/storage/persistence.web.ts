const key = "sergiyovich-prototype-v1";
export async function read(): Promise<string | null> {
  return localStorage.getItem(key);
}
export async function write(value: string): Promise<void> {
  localStorage.setItem(key, value);
}
