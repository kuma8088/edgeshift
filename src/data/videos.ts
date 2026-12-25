export const CHANNEL_URL = 'https://www.youtube.com/@edgeshift-ai';

export interface Video {
  id: string;
  /** The title shown on YouTube, unchanged. */
  title: string;
  /** Publication month. Shown so readers can tell how old the screens in the video are. */
  month: string;
}

const video = (id: string, month: string, title: string): Video => ({ id, month, title });

export const videos = {
  goals: video('W-W9QeiU5YU', '2023-01', 'Obsidianと報酬感覚プランニングを使った目標管理：1週間で7時間半のオンラインコースを完成させた目標管理法'),
  year: video('VhWshZ2QBiU', '2023-01', '年間目標を成就させるObisidianの使い方（初期設定、必要なプラグインのインストールなど）'),
  yearToDay: video('XlEsKQBEI38', '2023-02', 'Obsidian - 各時間軸ごとの目標管理ノートレイアウトを最適化する方法'),
  projects: video('KtHHQMXPykM', '2026-04', 'まだ設定してない？Cowork プロジェクトを設定してClaudeに本気を出させる方法 | Cowork Projects完全ガイド'),
  notedock: video('7SYK_9nH4i4', '2026-12', 'Claudeで書いて、Obsidianで直してる人へ｜Claudeアプリの中でノートを直接編集する方法'),
  folders: video('fqRInaOwoFU', '2026-04', 'Obsidian フォルダ適当に作ってない? 人間と AI に優しい 4 つのフォルダ（PARA 入門）'),
  choose: video('fABLNL0DyvY', '2026-05', 'NotebookLM と Obsidian × Claude ─ ツール使い分けとClaude を使った連携方法【非エンジニア向け】'),
};
