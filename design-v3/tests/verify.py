"""Optional browser smoke tests, requires playwright and Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, os
root=Path(__file__).resolve().parents[1]
url=Path(sys.argv[1]).resolve().as_uri() if len(sys.argv)>1 else (root/'index.html').as_uri()
shots=Path(os.environ.get('SCREENSHOTS','/tmp/buzhiban-qa'));shots.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'])
    ctx=browser.new_context(viewport={"width":1440,"height":1000},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
    page=ctx.new_page(); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.wait_for_selector('.hero')
    assert page.locator('.module-card').count()==6
    page.screenshot(path=str(shots/'desktop-home.png'),full_page=True)
    page.get_by_role('button',name='交班自查 快速勾选任务').click()
    page.locator('dialog input[type=checkbox]').first.check()
    assert page.locator('#check-count').inner_text()=='1'
    page.locator('dialog [data-action=favorite]').click()
    page.get_by_role('button',name='完成并返回').click()
    page.locator('#search-input').fill('文献');page.locator('#search-input').press('Enter')
    page.wait_for_selector('h1');assert '文献' in page.locator('h1').inner_text()
    assert page.locator('.resource-card').count()>=3
    page.locator('[data-action=filter][data-id=文献检索]').click()
    assert page.locator('.resource-card').count()==3
    page.locator('a[href="#workspace"]').first.click()
    page.wait_for_selector('#task-form')
    page.locator('#task-form input').fill('复盘循证阅读');page.locator('#task-form button').click()
    page.locator('.task-row input').check()
    assert page.locator('.task-row.done').count()==1
    page.locator('#notes-text').fill('学习资料：文献阅读');page.get_by_role('button',name='保存笔记').click()
    assert page.locator('.checklist-summary').inner_text().find('1/5')>=0
    assert page.locator('[data-resource-id=t-handover]').count()==1
    with page.expect_download() as dl:
        page.get_by_role('button',name='导出个人数据').click()
    assert dl.value.suggested_filename.endswith('.json')
    page.reload();page.wait_for_selector('#notes-text')
    assert page.locator('#notes-text').input_value()=='学习资料：文献阅读'
    assert page.locator('.task-row.done').count()==1
    page.locator('a[href="#tools"]').first.click()
    page.get_by_role('button',name='病程七章学习核对表').click()
    assert '学习自查框架' in page.locator('#template-body').inner_text()
    page.get_by_role('button',name='复制模板').click()
    page.wait_for_timeout(100)
    assert '模板已复制' in page.locator('#toast').inner_text() or '无法自动复制' in page.locator('#toast').inner_text()
    page.keyboard.press('Escape')
    page.locator('a[href="#community"]').first.click()
    page.wait_for_selector('#draft-text');page.locator('#draft-text').fill('测试共创草稿');page.get_by_role('button',name='保存本地草稿').click()
    page.reload();assert page.locator('#draft-text').input_value()=='测试共创草稿'
    for r in ('tools','directory','learn','research','grow','community','workspace','about'):
        page.goto(url+'#'+r);page.wait_for_selector('h1');assert page.locator('h1').is_visible()
        if r=='directory':assert page.locator('a[target="_blank"]').count()==8;page.screenshot(path=str(shots/'desktop-directory.png'),full_page=True)
    page.goto(url+'#home')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    mobile=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,device_scale_factor=1).new_page()
    mobile.on('pageerror',lambda e:errors.append(str(e)))
    mobile.goto(url);mobile.wait_for_selector('.hero')
    mobile.screenshot(path=str(shots/'mobile-home.png'),full_page=True)
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
    mobile.locator('.quick-card').first.click();assert mobile.locator('dialog').is_visible()
    mobile.locator('dialog button[aria-label="关闭详情"]').click()
    for r in ('tools','directory','learn','research','grow','community','workspace','about'):
        mobile.goto(url+'#'+r);mobile.wait_for_selector('h1');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth'),r
    assert not errors,errors
    print('PASS: desktop/mobile layout, all routes, search, filter, favorites, checklist, copy or fallback, local task/note/draft persistence, export, 8 official links, and no JS errors.')
    browser.close()
