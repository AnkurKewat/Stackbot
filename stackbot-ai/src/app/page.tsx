import { getCurrentUser } from "@/lib/auth-helpers";
import { fetchLiveStackBotTools } from "@/lib/backendTools";
import { StackBotApp } from "@/components/StackBotApp";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [user, liveData] = await Promise.all([
    getCurrentUser(),
    fetchLiveStackBotTools(),
  ]);
  return (
    <StackBotApp
      user={user}
      initialTools={liveData.tools}
      initialLaunches={liveData.launches}
      toolsSource={liveData.source}
    />
  );
}
