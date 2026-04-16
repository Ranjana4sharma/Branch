/** Logs only in development — keeps production I/O clean. */
export function devLog(...args) {
  if (process.env.NODE_ENV !== "production") {
    console.log(...args);
  }
}
