# 如何让任何人通过链接访问减重计划网站

当前网站是纯静态页面，只需把 `index.html`、`styles.css`、`app.js` 放到任意**可公网访问的托管服务**上，别人用浏览器打开链接即可使用。

---

## 方式一：GitHub Pages（推荐，免费）

1. **注册 GitHub**  
   打开 [github.com](https://github.com) 注册/登录。

2. **新建仓库**  
   - 点击 “New repository”  
   - 仓库名例如：`weight-loss-planner`  
   - 选 Public，创建仓库。

3. **上传网站文件**  
   - 在仓库里点击 “uploading an existing file”  
   - 把本地的 **index.html**、**styles.css**、**app.js** 三个文件拖进去（不要带外层文件夹，保证根目录就是这三个文件）  
   - 或者用 Git 在本地执行：
     ```bash
     cd weight-loss-planner
     git init
     git add index.html styles.css app.js
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/你的用户名/weight-loss-planner.git
     git push -u origin main
     ```

4. **开启 GitHub Pages**  
   - 仓库页面点 **Settings** → 左侧 **Pages**  
   - 在 “Source” 里选 **Deploy from a branch**  
   - Branch 选 **main**，文件夹选 **/ (root)**，保存。

5. **获得访问链接**  
   几分钟后，访问：  
   **https://你的用户名.github.io/weight-loss-planner/**  
   任何人联网打开这个链接即可使用网站。

---

## 方式二：Netlify（拖拽上传，免 Git）

1. 打开 [netlify.com](https://www.netlify.com) 并注册/登录。
2. 在 “Sites” 里点击 **Add new site** → **Deploy manually**。
3. 把整个 **weight-loss-planner** 文件夹（或至少包含 index.html 的文件夹）拖进页面。
4. 部署完成后会得到一个随机链接，如 `https://xxx.netlify.app`，可自定义子域名。

---

## 方式三：Vercel

1. 打开 [vercel.com](https://vercel.com) 并登录（可用 GitHub 登录）。
2. **Add New** → **Project**，选择 “Import Git Repository” 并连接 GitHub 仓库；  
   或选择 “Upload” 上传包含 index.html 的文件夹。
3. 部署后会得到 `https://xxx.vercel.app` 链接。

---

## 注意事项

- **数据只在本地**：网站用浏览器的 localStorage 存计划与记录，不经过服务器。换设备或换浏览器会看不到之前的数据；清除浏览器数据也会丢失。
- **链接分享**：把上面任一步骤得到的网址（如 `https://xxx.github.io/weight-loss-planner/`）发给别人，对方联网即可打开，无需登录。
- **HTTPS**：GitHub Pages、Netlify、Vercel 默认都是 HTTPS，链接安全可用。

任选一种方式部署后，把最终链接发给需要的人即可实现「任何人联网点击链接就能进入这个网站」。
