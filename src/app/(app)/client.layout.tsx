"use client";
import {ReactNode} from "react";
import {ApolloProvider} from "@apollo/client/react";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import {isProduction} from "better-auth";

const client = new ApolloClient({
    link: new HttpLink({ uri: "/api/graphql" }),
    cache: new InMemoryCache(),
    devtools: {
        enabled: !isProduction,
    },
});

export default function ClientAppLayout({ children }: { children: ReactNode }) {
    return (
        <ApolloProvider client={client}>
            {children}
        </ApolloProvider>
    )
}