import Stack from "@/components/ui/Stack";
import {Typography} from "@/components/ui/Typography";
import {useTranslations} from "next-intl";
import OAuthButtons from "@/components/auth/OAuthButtons";
import Divider from "@/components/ui/Divider";
import LoginForm from "@/components/auth/LoginForm";
import {providers} from "@/auth/provider";

export default function LoginPage() {
    const t = useTranslations();

    return (
        <Stack
            component={"main"}
            direction={"horizontal"}
            width={"100%"}
            hAlign={"center"}
            height={"calc(100dvh - 60px)"}
        >
            <Stack padding={[40, 20, 20, 20]} maxWidth={600} width={"100%"} gap={30} wrap={false}>
                <Stack>
                    <Typography variant={"title"}>{t("auth.login.title")}</Typography>
                    <Typography variant={"caption"} color={"lightSecondary"}>{t("auth.login.description")}</Typography>
                </Stack>

                <OAuthButtons
                    providers={providers.map(provider => ({
                        id: provider.id,
                        name: provider.publicName,
                        backgroundColor: provider.backgroundColor,
                        textColor: provider.textColor,
                    }))}
                />

                <Divider text={t("action.or")}/>

                <LoginForm />
            </Stack>
        </Stack>
    );
}