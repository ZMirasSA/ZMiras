import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Service, PortfolioItem, Review, SettingsMap, FAQItem, AdItem, ActivityFeedItem } from '@/lib/types';

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('services')
      .select('*')
      .order('display_order', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setServices(data ?? []);
        setLoading(false);
      });
  }, []);

  return { services, loading, error };
}

export function usePortfolio() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('portfolio')
      .select('*')
      .order('display_order', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setItems(data ?? []);
        setLoading(false);
      });
  }, []);

  return { items, loading, error };
}

export function useApprovedReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('reviews')
      .select('*')
      .eq('status', 'approved')
      .order('display_order', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setReviews(data ?? []);
        setLoading(false);
      });
  }, []);

  return { reviews, loading, error };
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = () => {
      supabase
        .from('site_settings')
        .select('key, value')
        .then(({ data, error: err }) => {
          if (!err && data) {
            const map: SettingsMap = {};
            for (const row of data as { key: string; value: string }[]) {
              map[row.key] = row.value;
            }
            setSettings(map);
          }
          setLoading(false);
        });
    };

    fetchSettings();

    const channel = supabase
      .channel('site_settings_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        fetchSettings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { settings, loading };
}

export function useFAQs() {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('faqs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .then(({ data, error: err }) => {
        if (!err && data) setFaqs(data as FAQItem[]);
        setLoading(false);
      });
  }, []);

  return { faqs, loading };
}

export function useAds() {
  const [ads, setAds] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAds = () => {
      supabase
        .from('ads')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .then(({ data, error: err }) => {
          if (!err && data) setAds(data as AdItem[]);
          setLoading(false);
        });
    };

    fetchAds();

    const channel = supabase
      .channel('ads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ads' }, () => {
        fetchAds();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { ads, loading };
}

export function useActivityFeed(limit = 5) {
  const [items, setItems] = useState<ActivityFeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = () => {
      supabase
        .from('activity_feed')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(limit)
        .then(({ data, error: err }) => {
          if (!err && data) setItems(data as ActivityFeedItem[]);
          setLoading(false);
        });
    };

    fetchFeed();

    const channel = supabase
      .channel('activity_feed_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity_feed' }, () => {
        fetchFeed();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return { items, loading };
}

export async function logActivity(type: string, title: string, description = '', icon = 'Activity') {
  await supabase.from('activity_feed').insert({
    type,
    title,
    description,
    icon,
    is_active: true,
  });
}
