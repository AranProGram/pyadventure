// Do not give submitted Python access to the page or its sign-in session.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js", "runner.js?v=otp1");
self.onmessage = async ({data:{id,method,args}}) => {
  try {
    const value = await self.PyRunner[method](...args);
    self.postMessage({id, value:method === "boot" ? true : value});
  } catch (error) {
    self.postMessage({id, error:String(error.message || error)});
  }
};
