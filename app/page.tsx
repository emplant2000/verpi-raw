import DemoClient from "./demo-client";

export default function Home() {
  const sandboxMode = process.env.PI_SANDBOX === "true";

  return <DemoClient sandboxMode={sandboxMode} />;
}
