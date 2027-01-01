'use client';

import { useEffect } from 'react';
import { getAdsState } from '@/lib/config/ads';

/**
 * 按「广告开关中心」加载 Google AdSense SDK。
 *
 * 用 adsenseLoader 字段（与"广告位是否上屏" adsense 解耦）：
 * 审核期 adsenseLoader=true + adsense=false → 只加载 SDK，不上广告位。
 * 发布商 ID 一律取中心配置解析出的 adsenseClientId，不再写占位常量。
 */
export function AdSenseLoader() {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const state = await getAdsState();
      if (cancelled || !state.adsenseLoader) return;
      if (document.querySelector('script[src*="adsbygoogle"]')) return;

      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${state.adsenseClientId}`;
      document.head.appendChild(script);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
