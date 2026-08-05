export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
  category: string
  available: boolean
}

export type MenuResponse = MenuItem[]
