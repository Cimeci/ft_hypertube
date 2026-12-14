#!/bin/zsh

PROJECT_DIR=$(git rev-parse --show-toplevel)

IMPORT_LIST='import scalars_gql from "@/graphql/scalars.graphql"'$'\n'
GRAPHQL_SCHEMA='${scalars_gql}'$'\n'

for FILEPATH in "$PROJECT_DIR/src/graphql/schema/"*.graphql; do
  FILENAME="${FILEPATH##*/}"
  NAME="${FILENAME%.*}"

  IMPORT_LIST+="import ${NAME}_gql from \"@/graphql/schema/$FILENAME\""$'\n'
  GRAPHQL_SCHEMA+='${'"$NAME"'_gql}'$'\n'

  printf "\33[2KAdding ${FILENAME}...\r"
done

GRAPHQL_SCHEMA="${GRAPHQL_SCHEMA%$'\n'}"

printf "\33[2KGenerating schema.ts...\n"
cat << EOF > "$PROJECT_DIR/src/graphql/schema.ts"
import {gql} from "graphql-tag";
$IMPORT_LIST
const typeDefs = gql(\`
$GRAPHQL_SCHEMA
\`);

export default typeDefs;
EOF

printf "\33[2KDone !\n"