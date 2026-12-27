# blog.tangzhangming.com

Hugo 博客，使用自己写的主题 **tzm**（`themes/tzm`，Tailwind CSS v4 + Typography），越简洁越好：
列表页只有年份、日期和标题；文章页带代码高亮、复制按钮和粘性目录。

## 本地开发

```sh
npm install
npm run dev      # Tailwind 监听 + hugo server（包含草稿）→ http://localhost:1313
```

## 构建

```sh
npm run build    # 编译 CSS → themes/tzm/assets/css/main.css，然后 hugo 输出到 public/
```

把 `public/` 上传到服务器即可。在服务器上构建需要 Node.js 和 Hugo（>= 0.128）。
`themes/tzm/assets/css/main.css` 是编译产物，已被 git 忽略；直接跑 `hugo` 会提示先执行 `npm run css:build`。

## 写文章

```sh
hugo new posts/my-post.md
```

Front matter 里 `tags` / `categories` 会显示为标签和分类（分类页的标题见 `content/categories/*/_index.md`）。

## 主题结构

```
themes/tzm/
├── layouts/
│   ├── _default/
│   │   ├── baseof.html      # <head>、头部、底部、脚本
│   │   ├── list.html        # 首页 / 归档 / 分类 / 标签下的文章列表（按年分组，只有标题）
│   │   ├── single.html      # 文章页：面包屑、元信息、折叠目录（手机）、正文、上下篇、粘性目录（桌面）
│   │   └── list.json.json   # 首页额外输出 /index.json，供主站拉取“最新文章”
│   ├── taxonomy/taxonomy.html  # /tags/ /categories/ 标签云
│   ├── 404.html
│   └── partials/            # head / header / footer / toc / menu-link ...
├── assets/
│   ├── css/tailwind.css     # 样式源文件（改这里）
│   ├── css/syntax.css       # Chroma 代码高亮配色（浅色 + .dark 深色）
│   └── js/main.js           # 深色模式、手机菜单、代码复制、目录滚动高亮
└── theme.toml
```

- 代码高亮由 Hugo 内置的 Chroma 完成（`hugo.toml` 的 `[markup.highlight]`），换配色用
  `hugo gen chromastyles --style=xxx` 重新生成 `syntax.css`。
- 目录取 h2 ~ h4，按“文中最浅的标题层级”自动归一化缩进，只写 h3 的文章也能得到正常的目录。

## 和主站联动

- 头部“首页 / 关于 / 友链”指向主站，地址来自 `hugo.toml` 的 `params.mainSite` 与 `menus.main`。
- 深色模式的偏好写在 `.tangzhangming.com` 的 cookie `theme` 里，和主站共用。
- 首页会输出 `/index.json`，主站首页用它显示“最新文章”。浏览器跨域读取需要博客这边加响应头：

```nginx
location = /index.json {
    add_header Access-Control-Allow-Origin "https://tangzhangming.com";
}
```

（Cloudflare Pages 可在 `_headers` 里写 ` /index.json \n Access-Control-Allow-Origin: https://tangzhangming.com`。）

## Cloudflare Pages

| 设置 | 值 |
| ---- | -- |
| 构建命令 | `npm run build`（不要用 Hugo 预设的 `hugo`，否则 Tailwind 不会被编译） |
| 构建输出目录 | `public` |
| 环境变量 `HUGO_VERSION` | `0.164.0`（重要：Pages 默认 Hugo 版本很老，跑不了这个主题） |
| 环境变量 `NODE_VERSION` | `22`（Tailwind v4 需要 Node ≥ 20） |

跨域头已经写在 `static/_headers` 里，部署后 `/index.json` 自动带上 `Access-Control-Allow-Origin`。

