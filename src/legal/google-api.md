EdgeShift の運営者は、YouTube チャンネルとサイトの運営、バックアップに、Google の API（ほかのソフトから Google のサービスを使うための窓口）を使うツールを使っています。使うのは運営者だけで、ほかの方の Google アカウントにはアクセスしません。このページは、[プライバシーポリシー](https://edgeshift.tech/privacy/)の一部で、このツールでの情報の扱いを説明します。

## YouTube チャンネルとサイトの運営（EdgeShift Tools）

YouTube API Services を使って、自分のチャンネルに動画を公開し、題名や説明文などを直し、コメントに返信します。YouTube から取得する情報は、次の3つです。

- 自分のチャンネルの視聴回数や収益などの数字
- 自分の動画に付いた、公開されているコメント
- ほかの方が公開している動画の題名、視聴回数、チャンネルの登録者数など

これらを、動画の企画、コメントへの返信、事業の収支の管理に使います。広告には使わず、売ることもありません。

保存する場所は、運営者の Mac と自宅のサーバー、GitHub の運営者だけが見られる場所です。収益の数字は、運営者の Google スプレッドシートにも入れます。分析や文章の下書きのために、Anthropic の Claude や OpenAI の ChatGPT などの AI に、数字やコメントの内容を送ることがあります。GitHub と AI の会社は、米国の会社です。

保存したコメントを消してほしいときは、下の問い合わせ先までご連絡ください。YouTube に表示されているコメントは、書いた方がご自分で消せます。

同じツールで、このサイトが Google の検索でどう見られているか（検索された言葉、表示とクリックの回数）も読み、サイトの改善に使います。保存する場所と、AI に送ることがあるのは、上と同じです。だれが検索したかは分かりません。

YouTube での情報の扱いについては、[Google のプライバシーポリシー](https://policies.google.com/privacy)と [YouTube の利用規約](https://www.youtube.com/t/terms)をご覧ください。

## バックアップ（rclone）

rclone というソフトで、運営者のファイルのバックアップを、運営者の Google Drive に置きます。Google Drive へのアクセスは、バックアップを置くことと、復元することだけに使います。

バックアップは暗号化してから置くので、Google は中身を読めません。アクセスに使う認証情報は、運営者の Mac の中に暗号化して保存します。Google Drive のデータを第三者に渡すことも、広告に使うこともありません。復元するときのほかは、人が中身を読むこともありません。

## アクセスの許可と、Google の決まり

アクセスの許可は、運営者が [Google アカウントの設定](https://security.google.com/settings/security/permissions)からいつでも取り消せます。

Google の API から受け取った情報は、Limited Use の要件を含む [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy) に従って使います。ほかのアプリに移すときも、同じ決まりに従います。

## 問い合わせ先

EdgeShift（運営：井村尚弥）。[contact@edgeshift.tech](mailto:contact@edgeshift.tech)、または[お問い合わせフォーム](https://edgeshift.tech/contact/)
