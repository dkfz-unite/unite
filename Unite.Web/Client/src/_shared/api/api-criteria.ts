import ApiClient from "./api-client";
import settings from "@/settings";

export default class CriteriaApi {
  private client: ApiClient;
  private baseUrl: string = `${settings.urls.composer}/criteria`;

  constructor() {
    this.client = new ApiClient();
  }

  // Experimental: generates search criteria from a natural-language request.
  public async generate(domain: string, text: string, criteria: any): Promise<any> {
    const url = `${this.baseUrl}/generate`;
    return this.client.post(url, { domain, text, criteria });
  }
}
