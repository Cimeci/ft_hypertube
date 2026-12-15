import {Sidebar} from "@/components/sidebar/Sidebar";
import ClientAppLayout from "./client.layout";
import {UserProvider} from "@/components/UserProvider";
import {getSession} from "@/lib/session";
import {redirect} from "next/navigation";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (session === null) return redirect("/auth/login");

    return (
        <UserProvider user={session.user}>
            <Sidebar>
                <ClientAppLayout>
                    {children}
                </ClientAppLayout>
            </Sidebar>
        </UserProvider>
    )
}