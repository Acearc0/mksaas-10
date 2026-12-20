import React, { useState } from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { QueryProvider } from '@lark-apaas/client-toolkit/components/QueryProvider';

/**
 * 本地应用壳层，替代 @lark-apaas/client-toolkit 的 AppContainer。
 *
 * AppContainer 会在页面右下角渲染平台水印（妙搭生成 / 豆包），并从
 * lf3-static.bytednsdoc.com 加载 Logo；它还带有平台埋点、useAppInfo 的远端
 * 请求等副作用，这些在 Vercel 独立部署环境下既不可用也不应该出现。
 *
 * 这里只保留业务真正依赖的能力：React Query、antd ConfigProvider 主题。
 */
function readAllCssVarColors() {
  try {
    if (typeof document === 'undefined') return {};
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string) => styles.getPropertyValue(name).trim() || undefined;
    return {
      background: read('--background'),
      destructive: read('--destructive'),
      primary: read('--primary'),
      foreground: read('--foreground'),
      warning: read('--warning'),
      success: read('--success'),
      muted: read('--muted'),
      mutedForeground: read('--muted-foreground'),
      border: read('--border'),
      popover: read('--popover'),
      accent: read('--accent'),
    };
  } catch {
    return {};
  }
}

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const [cssColors] = useState(readAllCssVarColors);

  const antdThemeToken = {
    colorBgBase: cssColors.background,
    colorError: cssColors.destructive,
    colorInfo: cssColors.primary,
    colorLink: cssColors.primary,
    colorPrimary: cssColors.primary,
    colorSuccess: cssColors.primary,
    colorTextBase: cssColors.foreground,
    colorWarning: cssColors.destructive,
  };

  const antdTableToken = {
    bodySortBg: cssColors.muted,
    borderColor: cssColors.border,
    expandIconBg: cssColors.background,
    filterDropdownBg: cssColors.popover,
    filterDropdownMenuBg: cssColors.popover,
    fixedHeaderSortActiveBg: cssColors.muted,
    footerBg: cssColors.muted,
    footerColor: cssColors.mutedForeground,
    headerBg: cssColors.muted,
    headerColor: cssColors.mutedForeground,
    headerFilterHoverBg: cssColors.muted,
    headerSortActiveBg: cssColors.muted,
    headerSortHoverBg: cssColors.muted,
    headerSplitColor: cssColors.border,
    rowExpandedBg: cssColors.background,
    rowHoverBg: cssColors.muted,
    rowSelectedBg: cssColors.accent,
    rowSelectedHoverBg: cssColors.accent,
    stickyScrollBarBg: cssColors.muted,
  };

  const antdPaginationToken = {
    itemActiveBg: cssColors.background,
    itemActiveBgDisabled: cssColors.muted,
    itemActiveColor: cssColors.primary,
    itemActiveColorDisabled: cssColors.muted,
    itemActiveColorHover: cssColors.muted,
    itemBg: cssColors.background,
    itemInputBg: cssColors.background,
    itemLinkBg: cssColors.background,
  };

  return (
    <QueryProvider>
      <ConfigProvider
        locale={zhCN}
        theme={{
          token: antdThemeToken,
          components: {
            Table: antdTableToken,
            Pagination: antdPaginationToken,
          },
        }}
      >
        {children}
      </ConfigProvider>
    </QueryProvider>
  );
}
