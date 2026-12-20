# 网站

双击 index.html 就能在浏览器里预览。

- data.js：作品标题、材料、尺寸、展览、摄影署名、履历（三语）。作品名统一显示日文原名（ja），英文名作副标题
- statements.js：每件作品的图片列表、视频、阐述（日文取自旧网站；英文、中文为翻译初稿，请核对）。作品说明按 日本語 → English → 中文 并列
- images/：网站用图。新图放进来，在 statements.js 里对应作品的 img 列表加上文件名，第一张是封面
- brush.js：鼠标笔触和按住作画
- style.css：版式参考 Take Ninagawa（白底黑字、灰色导航、细线分段、三列作品图），点缀色 红 #e0504f 绿 #6cae3f 蓝 #2647ff

界面语言默认日语，右上角切换 English、中文（index.html?lang=en 直接打开英文版）。

## Word（短文）怎么发
打开 https://github.com/XuQiuCheng2/xuqiucheng/edit/main/word.md （手机浏览器也可以），在最上面加一段：

    ## 2026.12.20 标题

    正文第一段

    正文第二段

点右上角 Commit changes 保存，大约 1 分钟后网站自动更新。标题可以不写，只写日期也行。
