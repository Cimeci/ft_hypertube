"use client";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import {ApolloProvider} from "@apollo/client/react";
import {IS_PRODUCTION_BUILD} from "@/lib/environnement";

const client = new ApolloClient({
    link: new HttpLink({ uri: "/api/graphql" }),
    cache: new InMemoryCache(),
    devtools: {
        enabled: !IS_PRODUCTION_BUILD,
    },
});

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <ApolloProvider client={client}>
            {children}
        </ApolloProvider>
    )
}