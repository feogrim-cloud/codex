import { z } from "zod";

const hostSchema = z.object({
  hostId: z.string(),
  asciiHostUrl: z.string(),
  verified: z.boolean().default(false)
});

export type YandexHost = z.infer<typeof hostSchema>;

export class YandexWebmasterClient {
  constructor(private readonly token: string, private readonly baseUrl = "https://api.webmaster.yandex.net") {}

  async fetchUserId(): Promise<string> {
    const response = await this.request("/v4/user");
    return z.object({ userId: z.string() }).parse(response).userId;
  }

  async fetchHosts(userId: string): Promise<YandexHost[]> {
    const response = await this.request(`/v4/user/${userId}/hosts`);
    return z.array(hostSchema).parse(response.hosts ?? []);
  }

  private async request(path: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        Authorization: `OAuth ${this.token}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Yandex API error: ${response.status}`);
    }

    return response.json();
  }
}
