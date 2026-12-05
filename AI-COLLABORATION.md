# AI 协作日志

## The starting idea

我最开始想做的是一个像素风学习陪伴游戏。

可以选一个学习搭子，和她或他一起待在房间、咖啡馆里。有人在写字，有人戴着耳机，窗外可以下雨、下雪，也可以有晚霞。累了之后，还能让三个人一起去海边兜风。

我比较在意的是画面看起来舒服：颜色不要太重，像素颗粒要统一，人物动作要自然，场景也要说得通。

I started with the idea of a pixel-art study companion game.

You could choose someone to study with in a room or café, change the weather and time of day, and take all three companions on a coastal drive during a break.

My main priority was how it felt to spend time there: gentle colors, consistent pixel detail, natural poses, and believable spaces.

## How we worked together

我负责确定方向和做创新性决策。

包括三个人的外貌、服装、性格、房间氛围、界面布局、动作、天气，以及具体到桌子朝向、窗外应该出现什么、头发往哪里吹这些细节。我会看草稿和网页预览，把不对的地方截图标出来，再继续修改。

AI 负责把这些要求做成素材和网页。

包括根据参考生成图像、编写页面、接入序列帧、同步左右视角的状态、实现番茄钟和待办，以及检查文件和协助上传。

使用的主要工具是 ChatGPT / Codex、图像生成工具、浏览器预览，以及GitHub Desktop和GitHub Pages。

I set the direction and made the creative decisions.

I defined the characters, clothes, personalities, environments, interface, activities, and weather. I also reviewed details such as desk orientation, window views, and hair movement, using screenshots to point out problems.

AI helped turn those decisions into artwork and a working website.

It assisted with image generation, code, animation playback, shared scene states, the timer and task list, debugging, packaging, and deployment.

The main tools were ChatGPT / Codex, image generation tools, browser previews, GitHub Desktop, and GitHub Pages.

## From drafts to a playable game

### 1. Establishing the look

先确定Jennifer、青和Minato的人物设定，再扩展内外景、天气和昼夜版本。

这一阶段改得比较多的是头发长度、眼睛形状、像素颗粒和空间比例。我的要求是：他们可以各有特点，但在同一个游戏中要有统一感。

We first established Jennifer, Qing, and Minato, then developed the indoor and outdoor scenes, weather, and lighting variations.

The early revisions focused on hairstyles, eye shapes, pixel detail, and scale. Each character needed a distinct personality while still belonging to the same game.

### 2. Building the interactions

接着加入选人、加载画面、场景切换、番茄钟、待办、音乐和人物反馈。

这里也做了一些取舍。比如待办在不同场景里共用，番茄钟进行中暂时不能换场景；开车界面固定晴天，只保留时段切换。后来也去掉了青抽烟的动作，待机只保留点桌面。

这些都是在预览之后慢慢定下来的。

We then added character selection, loading screens, scene switching, the focus timer, tasks, music, and character reactions.

Some decisions changed during review: tasks became shared across scenes, active timer sessions locked scene switching, and the road trip kept clear weather with adjustable lighting. Qing’s smoking activity was later removed, leaving desk tapping as her idle activity.

### 3. The hardest part: layering and consistency

静态图看起来没问题，动起来之后还是会发现很多小问题。

比如头发后面漏出大海、眨眼时眼睛错位、下巴出现双重轮廓，或者手和桌面接不上。左右两个视角也出现过人物座位、道具和动作对不上的情况。

我会尽量具体地指出是哪一个人物、哪一个动作、哪一块位置。AI再检查对应的底图、帧图、遮罩和合成顺序，局部修补。

后面我反复强调的一点是：尽量做最小改动，已经清楚、已经对的地方就保留。

A still image could look fine while revealing problems during playback.

We encountered sea showing through hair, misaligned blinking, doubled facial outlines, and hands overlapping desks incorrectly. The two views sometimes disagreed about a character’s seat, props, or activity.

I identified the character, activity, and affected area as specifically as possible. AI then checked the source images, animation frames, masks, and layer order.

A key rule in later revisions was to make small, targeted changes and preserve the parts that already worked.

### 4. Making the drive feel believable

开车场景也反复调整过。车辆的方向和道路需要一致，机位要固定，不能整张图一起飘。

最后的方向是保留车和人物的位置，让道路、树木和护栏按距离经过。远处慢一些，近处快一些，海面再加一点移动和波光。人物头发、眨眼和小幅转向用对应的帧图表现。

The driving scene needed several revisions. The car had to align with the road, and the camera needed to stay fixed relative to it.

The approach was to keep the car and occupants stable while the road, trees, and barriers passed by at different speeds. The sea gained gentle movement and highlights, while frame-based animation handled hair, blinking, and small steering motions.

### Making sure it actually opens

上传后曾经出现过选人画面缺图、进不了场景的问题。检查发现，一张小人行走素材漏进了上传包，另外部分文件夹名称变化也影响了素材路径。

补齐素材、恢复路径并重新上传后，又在实际网站里检查了选人、三个单人场景、室内外切换、雨雪，以及三人开车的听歌、看海和休息动作。

这次也让我意识到，文件放进仓库之后，还得在最后提交的那个链接里实际点一遍。

After uploading, we encountered missing selection artwork and scenes that would not open. A walking sprite had been omitted from the upload package, and renamed folders also affected asset paths.

After restoring the files and paths, we checked the published website: character selection, all three solo scenes, indoor and outdoor switching, rain and snow, and the road trip’s listening, watching, and resting activities.

This made the final live-site check an important part of the process.

## What I learned

对我来说，和 AI 合作最有用的方式，是把自己想要的东西说具体，然后真的去看结果。

“这里不太对”并不是个很有效的表达，指出是哪一帧、哪个位置、和什么东西重叠，修改会更有方向。到了后期，也要简短概括：不需要动的背景就保持静止，可以复用的清晰素材就继续用，不必每次都重新生成。

这个游戏是在一轮轮“这里再改一点”“这个保留就好”里慢慢做出来的。创意、选择和验收由我来定，AI帮我把这些想法一步步落到画面和网页里。

For me, the most useful way to work with AI was to describe what I wanted clearly, then look carefully at the result.

Specific feedback about a frame, position, or overlap gave each revision a clearer direction. Later in the project, simplifying also mattered: keeping backgrounds still where appropriate, reusing clear artwork, and avoiding unnecessary regeneration.

The game grew through many small decisions about what to change and what to keep. I guided the concept, choices, and review, while AI helped turn those decisions into the artwork and website.

## Current project

截至2026年12月5日，当前提交版本已完成上传，并检查了上述主要场景和切换流程。

As of December 5, 2026, the current submission has been uploaded, and the main scenes and transitions described above have been checked.
