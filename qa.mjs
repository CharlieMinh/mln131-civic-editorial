import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const output = 'public-preview';
const url = 'http://127.0.0.1:' + (process.env.PORT || 4173);
await mkdir(output,{recursive:true});
const browser = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'msedge',headless:true});
const issues = [];
const tested = [];
const expected = ['bia','mo-dau','lich-su','ban-chat','hinh-thuc','quan-he','sau-dac-diem','phat-huy','son-ha','phuong-huong','hai-co-che','gop-y','on-tap','doi-chieu','phan-bien','nguon','cam-on','giai-ma'];
const ready = page => page.waitForFunction(() => window.deck?.isReady() && document.fonts.status==='loaded');
function monitor(page) {
  page.on('pageerror',error=>issues.push(error.message));
  page.on('console',message=>{if(message.type()==='error')issues.push(message.text()+" "+JSON.stringify(message.location()))});
  page.on('requestfailed',request=>issues.push(request.url()+': '+request.failure()?.errorText));
  page.on('response',response=>{if(response.status()>=400)issues.push(response.status()+' '+response.url());});
}
try {
  for (const viewport of [{width:1920,height:1080},{width:1366,height:768}]) {
    const page = await browser.newPage({viewport,reducedMotion:'reduce'});
    monitor(page);
    await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
    await page.goto(url);
    await ready(page);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await page.locator('.slides > section').evaluateAll(slides=>slides.map(s=>s.id)),expected);
    const sizes=[];
    for (const [i,id] of expected.entries()) {
      if(i>0) await page.keyboard.press('ArrowRight');
      await page.waitForFunction(id=>window.deck.getCurrentSlide().id===id,id);
      const layout=await page.locator('.slides > section.present .sheet').evaluate(sheet=>{
        const limit=sheet.getBoundingClientRect();
        const source=sheet.querySelector('.source')?.getBoundingClientRect();
        const bad=[];
        for (const el of sheet.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,blockquote')) {
          if (!el.getClientRects().length) continue;
          const r=el.getBoundingClientRect();
          if(r.right>limit.right+1||r.bottom>(source?.top||limit.bottom)+1||r.left<limit.left-1) bad.push(el.textContent.slice(0,80));
        }
        for (const el of sheet.querySelectorAll('img')) if (!el.complete || !el.naturalWidth) bad.push(el.getAttribute('src'));
        return {font:document.fonts.check('32px "Be Vietnam Pro"','ở Việt Nam'),serif:document.fonts.check('48px "Noto Serif Variable"','xã hội chủ nghĩa'),bad};
      });
      if(layout.bad.length) issues.push(viewport.width+' '+id+' overflow: '+layout.bad.join(' | '));
      if(!layout.font||!layout.serif) issues.push(viewport.width+' '+id+' missing font');
      sizes.push(id);
      if(viewport.width===1920) await page.screenshot({path:output+'/slide-'+String(i+1).padStart(2,'0')+'.png'});
    }
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(()=>deck.getCurrentSlide().id==='cam-on');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>deck.isOverview());
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!deck.isOverview());
    tested.push(viewport.width+'x'+viewport.height+': '+sizes.length+' slides, tiến/lùi, overview, font, tải cục bộ');
    await page.close();
  }

  const motion = await browser.newPage({viewport:{width:1366,height:768}});
  monitor(motion);
  await motion.goto(url+'/#/quan-he');
  await ready(motion);
  await motion.waitForFunction(()=>deck.getCurrentSlide().id==='quan-he');
  await motion.waitForTimeout(1400);
  assert.equal(await motion.locator('.relationship .draw').first().evaluate(el=>parseFloat(getComputedStyle(el).strokeDashoffset)),0);
  await motion.keyboard.press('ArrowRight');
  await motion.waitForFunction(()=>deck.getCurrentSlide().id==='sau-dac-diem');
  assert.equal(await motion.locator('.relationship [data-head]').evaluate(el=>el.style.transform),'');
  await motion.keyboard.press('ArrowLeft');
  await motion.waitForFunction(()=>deck.getCurrentSlide().id==='quan-he');
  const popup = motion.waitForEvent('popup',{timeout:6000});
  await motion.getByRole('button',{name:'Chế độ người nói'}).click();
  const notes = await popup;
  monitor(notes);
  await notes.waitForFunction(()=>document.body.innerText.includes('Dân chủ và Nhà nước có quan hệ hai chiều'),{},{timeout:8000});
  tested.push('Liên kết sâu, kết thúc vẽ SVG, dọn GSAP khi đổi slide, ghi chú trong cửa sổ người nói');
  await notes.close();
  await motion.getByRole('button',{name:'Toàn màn hình'}).click();
  await motion.waitForFunction(()=>!!document.fullscreenElement);
  await motion.evaluate(()=>document.exitFullscreen());
  tested.push('Fullscreen API: vào và thoát');
  await motion.close();


  const gamePage = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  monitor(gamePage);
  await gamePage.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort());
  await gamePage.goto(url+'/#/giai-ma');
  await ready(gamePage);
  const start = gamePage.getByRole('button', {name:'Bắt đầu game'});
  await start.focus();
  await gamePage.keyboard.press('Enter');
  await gamePage.getByText('Câu 1/5', {exact:true}).waitFor();
  assert.equal(await gamePage.locator('[data-game-clues] li').count(),3);
  assert.equal(await gamePage.locator('[data-game-options] button').count(),6);
  const answers = ['4','3','3','5','2'];
  for (const [position, answer] of answers.entries()) {
    await gamePage.getByText('Câu '+(position+1)+'/5', {exact:true}).waitFor();
    if (position === 2) await gamePage.getByRole('button', {name:'Hiến pháp', exact:true}).click();
    else await gamePage.keyboard.press(answer);
    assert.equal(await gamePage.locator('[data-game-options] button:disabled').count(),6);
    const result = await gamePage.locator('[data-game-feedback]').textContent();
    assert.ok(result.startsWith(position === 1 ? 'Đáp án là Đại diện. ' : 'Chính xác. '));
    await gamePage.keyboard.press('Enter');
  }
  await gamePage.getByText('Cả lớp trả lời đúng 4/5 câu.', {exact:true}).waitFor();
  await gamePage.getByRole('button', {name:'Chơi lại'}).click();
  await gamePage.getByText('Câu 1/5', {exact:true}).waitFor();
  await gamePage.getByRole('button', {name:'Về hướng dẫn'}).click();
  await start.waitFor();
  assert.equal(await gamePage.evaluate(() => deck.getCurrentSlide().id),'giai-ma');
  tested.push('Slide 18: mở game, 5 câu, chuột và bàn phím, phản hồi, điểm và chơi lại khi offline');
  await gamePage.close();

  const pdf = await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
  monitor(pdf);
  await pdf.goto(url+'/?print-pdf');
  await ready(pdf);
  await pdf.waitForFunction(()=>document.querySelectorAll('.pdf-page').length===18);
  assert.equal(await pdf.locator("#bia .sheet").evaluate(sheet=>sheet.offsetHeight),1080);
  await pdf.pdf({path:output+'/MLN131-du-phong.pdf',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
  tested.push('PDF: 18 trang Reveal, nền in và trạng thái cuối của động hiệu');
  await pdf.close();

  const downloads = await browser.newPage({acceptDownloads:true});
  monitor(downloads);
  await downloads.goto(url+'/#/son-ha');
  await ready(downloads);
  const downloadEvent = downloads.waitForEvent('download');
  await downloads.getByRole('link',{name:'Tải PDF toàn bộ 18 slide'}).click();
  const download = await downloadEvent;
  assert.equal(download.suggestedFilename(),'MLN131-Dan-chu-va-Nha-nuoc-phap-quyen.pdf');
  assert.deepEqual(await readFile(await download.path()),await readFile(output+'/MLN131-du-phong.pdf'));
  tested.push('Nút PDF tải đúng bản toàn bộ 18 slide từ slide Sơn Hạ');
  await downloads.close();
} finally {
  await browser.close();
  await writeFile(output+'/qa-results.json',JSON.stringify({tested,issues},null,2),'utf8');
  console.log(JSON.stringify({tested,issues},null,2));
}
assert.equal(issues.length,0);
