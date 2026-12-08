import { Form, Input, type FormItemProps, type InputProps } from 'antd'

interface BoundInputProps extends InputProps {
  name: string
  label: string
  rules?: FormItemProps['rules']
}

export function BoundInput({ name, label, rules, ...input }: BoundInputProps) {
  return (
    <Form.Item name={name} label={label} rules={rules}>
      <Input {...input} />
    </Form.Item>
  )
}
