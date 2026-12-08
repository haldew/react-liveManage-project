import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { QueryTable } from './QueryTable'
import { zodFieldErrors } from './form-errors'

describe('core UI', () => {
  it('QueryTable 展示错误并允许重试', () => {
    const retry = vi.fn()
    render(<QueryTable columns={[]} error={new Error('网络中断')} onRetry={retry} />)
    expect(screen.getByText('网络中断')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /重\s*试/ }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it('将 Zod issue 映射到表单字段', () => {
    const result = z.object({ name: z.string().min(2, '至少两个字') }).safeParse({ name: '' })
    expect(result.success).toBe(false)
    if (!result.success) expect(zodFieldErrors(result.error)).toEqual({ name: '至少两个字' })
  })
})
