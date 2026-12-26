import { RESTDataSource } from "@apollo/datasource-rest";

export class ArchiveOrgDataSource extends RESTDataSource {
    baseURL = "https://archive.org";

    async getSearchSuggestions(search: string): Promise<string[]> {
        const res = await this.get<unknown>(`/advancedsearch.php?q=title:(${search}*)&fl%5B%5D=identifier&fl%5B%5D=title&rows=8&sort%5B%5D=downloads+desc&output=json`);
        return res.response.docs.map(doc => (doc.title as string));
    }
}