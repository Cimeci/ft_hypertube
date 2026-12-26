import ClientAppLayout from "./client.layout";
import {UserProvider} from "@/components/UserProvider";
import {getSession} from "@/lib/session";
import {redirect} from "next/navigation";
import {Navigation} from "@/components/navigation/Navigation";
import {NavigationProvider} from "@/components/navigation/NavigationProvider";

export default async function AppLayout({children}: { children: React.ReactNode }) {
    const session = await getSession();
    if (session === null) return redirect("/auth/login");

    return (
        <ClientAppLayout>
            <UserProvider user={session.user}>
                <NavigationProvider>
                    <Navigation>
                        {children}
                    </Navigation>
                </NavigationProvider>
            </UserProvider>
        </ClientAppLayout>
    )
}