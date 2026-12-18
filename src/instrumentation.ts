export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { EnvHttpProxyAgent, setGlobalDispatcher } = await import("undici")
    setGlobalDispatcher(new EnvHttpProxyAgent())
  }
  console.log("PROXY ENV:", process.env.HTTPS_PROXY, process.env.HTTP_PROXY)
}