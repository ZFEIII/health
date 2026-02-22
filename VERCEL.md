# 用 Vercel 部署减重计划网站

部署后你会得到一个 **https://xxx.vercel.app** 的链接，任何人联网即可访问。

---

## 方法一：网页上传（不用 Git）

1. 打开 **[vercel.com](https://vercel.com)**，用 GitHub / 邮箱注册并登录。
2. 点击 **Add New…** → **Project**。
3. 选择 **Deploy without Git** 或 **Upload**（若界面有 “Browse” / “Upload” 则选上传）。
4. 选择你电脑里的 **weight-loss-planner** 文件夹（必须包含 `index.html`、`styles.css`、`app.js`），上传。
5. 点击 **Deploy**，等待几十秒。
6. 部署完成后会显示 **Visit**，点进去就是你的网站链接，例如：  
   `https://weight-loss-planner-xxx.vercel.app`  
   把这个链接发给别人即可。

---

## 方法二：用 GitHub 仓库（推荐，便于以后更新）

1. 把项目推到 GitHub（若还没推）：
   ```bash
   cd weight-loss-planner
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/weight-loss-planner.git
   git push -u origin main
   ```
2. 打开 **[vercel.com](https://vercel.com)**，登录后点 **Add New…** → **Project**。
3. 选择 **Import Git Repository**，连接 GitHub，选中 **weight-loss-planner** 仓库。
4. **Root Directory** 保持默认（或填 `./`），**Framework Preset** 选 **Other** 或留空。
5. 点击 **Deploy**。
6. 完成后会得到 `https://weight-loss-planner-xxx.vercel.app`；之后每次 `git push` 都会自动重新部署。

---

## 自定义域名（可选）

在 Vercel 项目里进入 **Settings** → **Domains**，可绑定自己的域名（如 `diet.yourname.com`）。

---

**说明**：数据保存在访问者的浏览器本地，不会上传到 Vercel；换设备或清除缓存会丢失记录。
