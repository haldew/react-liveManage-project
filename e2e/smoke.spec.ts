import { expect, test } from '@playwright/test'

test('管理员登录并筛选主播', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: '管理员快捷登录' }).click()
  await expect(page).toHaveURL(/\/streamers$/)
  await expect(page.getByRole('heading', { name: '主播管理' })).toBeVisible()
  await page.getByPlaceholder('搜索主播或房间码').fill('星河')
  await page.getByPlaceholder('搜索主播或房间码').press('Enter')
  await expect(page.getByText('星河小队')).toBeVisible()
  await expect(page.getByText('晚风频道')).not.toBeVisible()
})

test('管理员执行场次状态流转', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '管理员快捷登录' }).click()
  await page.getByRole('link', { name: '场次' }).click()
  await expect(page.getByRole('heading', { name: '直播场次' })).toBeVisible()
  await page.getByRole('button', { name: '开播' }).click()
  await expect(page.getByText('直播中')).toBeVisible()
})

test('观察员界面只读', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '观察员快捷登录' }).click()
  await expect(page.getByText('观察员')).toBeVisible()
  await expect(page.getByRole('button', { name: '新建主播' })).toHaveCount(0)
  await page.getByRole('link', { name: '场次' }).click()
  await expect(page.getByRole('button', { name: '新建场次' })).toHaveCount(0)
  await expect(page.getByText('只读').first()).toBeVisible()
})

test('并行 live 冲突时给出业务错误提示', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '管理员快捷登录' }).click()
  await page.getByRole('link', { name: '场次' }).click()
  await page.getByRole('button', { name: '开播' }).click()
  await expect(page.getByText('直播中')).toBeVisible()

  await page.getByRole('button', { name: '新建场次' }).click()
  await page.getByLabel('主播').click()
  await page.getByTitle('星河小队').click()
  await page.getByLabel('标题').fill('第二场冲突专场')
  await page.getByLabel('开始时间').fill('2026-12-11T13:00')
  await page.getByLabel('结束时间').fill('2026-12-11T14:00')
  await page.getByRole('button', { name: '创建' }).click()
  await expect(page.getByText('第二场冲突专场')).toBeVisible()

  await page.getByRole('button', { name: '开播' }).click()
  await expect(page.getByText(/该主播已有直播中的场次|已有直播/)).toBeVisible()
})
