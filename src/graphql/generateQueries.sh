#!/bin/zsh

PROJECT_DIR=$(git rev-parse --show-toplevel)

mkdir -p "$PROJECT_DIR/src/graphql/query/generated"

for FILEPATH in "$PROJECT_DIR/src/graphql/query/"*.graphql; do
  FILENAME="${FILEPATH##*/}"
  NAME="${FILENAME%.*}"

  printf "Generating $NAME.ts"

  CONST_NAME=$(printf '%s' "$NAME" | sed -E 's/([a-z0-9])([A-Z])/\1_\2/g' | tr '[:lower:]' '[:upper:]')
  QUERY=$(cat $FILEPATH)

  cat << EOF > "$PROJECT_DIR/src/graphql/query/generated/$NAME.ts"
import { gql } from "@/graphql/generated";

export const $CONST_NAME = gql(\`
$QUERY
\`)
EOF
  printf "\r\33[2KGenerated $NAME.ts\n"
done
