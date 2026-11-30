import type { AxiosRequestConfig } from 'axios'

export type EndpointOptions = Omit<
  AxiosRequestConfig,
  'url' | 'baseURL' | 'method' | 'params' | 'data'
>

export interface HttpClient {
  get<T>(path: string, options?: AxiosRequestConfig): Promise<{ data: T }>

  post<T>(
    path: string,
    body: unknown,
    options?: AxiosRequestConfig,
  ): Promise<{ data: T }>
}
