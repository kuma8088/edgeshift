import { copy } from './copy';

interface Image { src: string; width: number; height: number; alt: string }
interface Plugin {
  id: string; name: string; path: string; repo: string; kind: string; catch: string; body: string; note: string; facts: string[];
  /** The whole screen, at the top of the plugin's page. */
  image: Image;
  /** A part of the screen, in the card on the top page. */
  row: Image;
}

export const plugins: Plugin[] = [
  {
    id: 'notedock',
    name: 'NoteDock',
    path: '/notedock/',
    repo: 'https://github.com/kuma8088/notedock',
    kind: 'Claudeのデスクトップアプリのプラグイン',
    catch: copy.nd_catch,
    body: copy.nd_body,
    image: { src: '/images/plugins/notedock-editor.webp', width: 1470, height: 920, alt: 'NoteDockの画面。左に「月曜日の予定」というノート、右にカレンダー、時間割、タスク、ファイルの一覧が並ぶ' },
    row: { src: '/images/plugins/notedock-note.webp', width: 900, height: 640, alt: 'NoteDockで「月曜日の予定」というノートを開いた画面。文字の大きさ、リスト、リンクのボタンが上に並ぶ' },
    note: 'サンプルのノートを開いた画面です',
    facts: ['無料で公開。使うにはClaudeの有料プラン（Pro以上）が必要', 'AppleシリコンのMac（M1以降のMac）に対応。Windowsは試験中', '開発途中のプレビュー版'],
  },
  {
    id: 'polaris-planner',
    name: 'Polaris Planner',
    path: '/polaris-planner/',
    repo: 'https://github.com/kuma8088/obsidian-polaris-planner',
    kind: 'ノートアプリ「Obsidian」のプラグイン',
    catch: copy.pp_catch,
    body: copy.pp_body,
    image: { src: '/images/plugins/polaris-home.webp', width: 1512, height: 1487, alt: 'Polaris Plannerのホームのいちばん上。「2027年の計画」の下に今週の目標が開いていて、1月と1〜3月は1行ずつにたたまれている' },
    row: { src: '/images/plugins/polaris-tasks.webp', width: 924, height: 715, alt: '今日のタスク2つ。上のタスクは「つながる先」を押して開き、今週、今月、四半期、1年の目標が並ぶ' },
    note: '架空の人の計画を入れた画面です',
    facts: ['無料。画面は日本語だけ', 'タスクを作って目標とつなげるには、別の方が作ったプラグイン「TaskNotes」も必要', 'AppleシリコンのMacと、その中で動かしたARM版のWindows 11（0.1.2まで）で動作を確認。IntelやAMDのWindowsパソコンでは、まだ試していません'],
  },
];
