import { baseApi } from '@/services/baseApi';
import type { DummyCartsResponse, DummyUsersResponse } from '../types/shipment.types';

export const shipmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<DummyUsersResponse, number | void>({
      query: (limit = 25) => ({
        url: '/users',
        method: 'GET',
        params: { limit },
      }),
      providesTags: ['Users'],
    }),
    getCarts: builder.query<DummyCartsResponse, number | void>({
      query: (limit = 20) => ({
        url: '/carts',
        method: 'GET',
        params: { limit },
      }),
      providesTags: ['Carts'],
    }),
  }),
});

export const { useGetUsersQuery, useGetCartsQuery } = shipmentsApi;
