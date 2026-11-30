export interface HttpClient {
  get<T>(
    path: string,
    options?: { params: Record<string, string | number> },
  ): Promise<{ data: T }>

  post<T>(path: string, body: unknown): Promise<{ data: T }>
}
