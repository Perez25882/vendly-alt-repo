import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export const useClientMetrics = () => {
  return useQuery({
    queryKey: ['clientMetrics'],
    queryFn: async () => {
      const { data } = await api.get('/clients/me/metrics');
      return data.data;
    },
  });
};

export const useClientResellers = () => {
  return useQuery({
    queryKey: ['clientResellers'],
    queryFn: async () => {
      const { data } = await api.get('/clients/me/resellers');
      return data.data; // array of resellers
    },
  });
};

export const useClientProducts = () => {
  return useQuery({
    queryKey: ['clientProducts'],
    queryFn: async () => {
      const { data } = await api.get('/products'); // Assuming getting products
      return data.data; 
    },
  });
};

export const useResellerMetrics = () => {
  return useQuery({
    queryKey: ['resellerMetrics'],
    queryFn: async () => {
      const { data } = await api.get('/resellers/me/metrics');
      return data.data;
    },
  });
};

export const useAvailableProducts = (clientId: string) => {
  return useQuery({
    queryKey: ['availableProducts', clientId],
    queryFn: async () => {
      const { data } = await api.get(`/resellers/products/${clientId}`);
      return data.data;
    },
    enabled: !!clientId,
  });
};
