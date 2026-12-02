import Stack from "@/components/ui/Stack";
import SignupForm from "@/components/auth/SignupForm";
import {providers} from "@/auth/provider";

export default function RegisterPage() {
    return (
        <Stack
            component={"main"}
            direction={"horizontal"}
            width={"100%"}
            hAlign={"center"}
            height={"calc(100dvh - 60px)"}
        >
            <Stack padding={[40, 20, 20, 20]} maxWidth={600} width={"100%"} gap={30} wrap={false}>
                <SignupForm
                    providers={providers.map(provider => ({
                        id: provider.id,
                        name: provider.publicName,
                        backgroundColor: provider.backgroundColor,
                        textColor: provider.textColor,
                    }))}
                />
            </Stack>
        </Stack>
    );
}