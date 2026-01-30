# GitHub アップロード & GitHub Pages 公開ガイド

stIDEをGitHubにアップロードし、GitHub Pagesとして無料で公開するためのステップバイステップガイドです。

## 1. アップロードするファイル（ファイル構成）

GitHubには、**ソースコードのみ**をアップロードします。ビルド済みのファイルや依存ライブラリは含めません。

### ✅ アップロードが必要なもの

- `src/` (ソースコード)
- `public/` (静的アセット)
- `package.json`, `package-lock.json` (依存関係の定義)
- `vite.config.ts` (ビルド設定)
- `tailwind.config.js`, `postcss.config.js` (デザイン設定)
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` (TypeScript設定)
- `index.html` (エントリーポイント)
- `.gitignore` (アップロード除外設定)

### ❌ アップロードしてはいけないもの

- `node_modules/` (膨大なライブラリ群。自動生成されるため不要)
- `dist/` (ビルド済みファイル。GitHub Pages側で生成させるため不要)

---

## 2. GitHub リポジトリへのアップロード手順

### 手順 A: コマンドラインで行う（推奨）

1.  GitHubで新しいリポジトリ（例: `stIDE`）を作成します。
2.  ターミナル（PowerShellなど）で以下のコマンドを実行します：

```bash
# 1. Gitの初期化
git init

# 2. すべてのファイルをステージング（.gitignoreに従って除外されます）
git add .

# 3. 初回コミット
git commit -m "initial commit: stIDE Phase 3 complete"

# 4. メインブランチに切り替え
git branch -M main

# 5. リモートリポジトリの紐付け（URLは自分のものに変更してください）
git remote add origin https://github.com/あなたのユーザー名/stIDE.git

# 6. アップロード
git push -u origin main
```

---

## 3. GitHub Pages への公開設定

Viteプロジェクトは、GitHub Actionsを使用して自動的にビルドとデプロイを行うのが最も簡単です。

1.  GitHubリポジトリの **Settings** タブをクリックします。
2.  左サイドバーの **Pages** を選択します。
3.  **Build and deployment** セクションの **Source** を「GitHub Actions」に変更します。
4.  上部にある **Statis HTML** の「Configure」ボタン... ではなく、**「Suggest for you」などで表示される Vite 用のテンプレート**を選択するか、以下の手順で設定します。

### 自動デプロイ用のアクション作成

リポジトリ内に `.github/workflows/deploy.yml` というファイルを以下の内容で作成してコミットしてください：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

これで、コードを `main` ブランチに `push` するたびに、自動的に `npm run build` が実行され、サイトが更新されます！

## 4. 完成したURLの確認

GitHubリポジトリの **Settings > Pages** で、`https://あなたのユーザー名.github.io/stIDE/` のようなリンクが表示されていれば成功です。
