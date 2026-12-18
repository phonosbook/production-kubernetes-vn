import { defineConfig } from 'vitepress'

const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.BASE ?? (repo && !repo.endsWith('.github.io') ? `/${repo}/` : '/')

const chapters = [["/01-mo-dau", "Mở đầu"], ["/02-foreword", "Foreword"], ["/03-preface", "Preface"], ["/04-chapter-1-con-duong-dan-den-san-xuat", "CHAPTER 1 — Con đường dẫn đến sản xuất"], ["/05-chapter-2-mo-hinh-trien-khai", "CHAPTER 2 Mô hình triển khai"], ["/06-chapter-3-thoi-gian-chay-vung-chua", "CHAPTER 3 — Thời gian chạy vùng chứa"], ["/07-chapter-4-kho-luu-tru-container", "CHAPTER 4 — Kho lưu trữ container"], ["/08-chapter-5-pod-networking", "CHAPTER 5 Pod Networking"], ["/09-chapter-6-service-routing", "CHAPTER 6 Service Routing"], ["/10-chapter-7-quan-ly-bi-mat", "CHAPTER 7 Quản lý bí mật"], ["/11-chapter-8-kiem-soat-tuyen-sinh", "CHAPTER 8 — Kiểm soát tuyển sinh"], ["/12-chapter-9-observability", "CHAPTER 9 Observability"], ["/13-chapter-10-identity", "CHAPTER 10 Identity"], ["/14-chapter-11-dich-vu-nen-tang-xay-dung", "CHAPTER 11 — Dịch vụ nền tảng xây dựng"], ["/15-chapter-12-multitenancy", "CHAPTER 12 Multitenancy"], ["/16-chapter-13-autoscaling", "CHAPTER 13 Autoscaling"], ["/17-chapter-14-can-nhac-ve-don-dang-ky", "CHAPTER 14 Cân nhắc về đơn đăng ký"], ["/18-chapter-15-chuoi-cung-ung-phan-mem", "CHAPTER 15 — Chuỗi cung ứng phần mềm"], ["/19-chapter-16-tom-tat-nen-tang", "CHAPTER 16 Tóm tắt nền tảng"], ["/20-con-nhieu-dieu-khac-nua", "Còn nhiều điều khác nữa."]]

export default defineConfig({
  lang: "vi-VN",
  base,
  title: "Production Kubernetes",
  description: "Production Kubernetes — Josh Rosso, Rich Lander, Alexander Brand, John Harris",
  cleanUrls: true,
  ignoreDeadLinks: true,
  head: [['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }]],
  markdown: { theme: { light: 'github-light', dark: 'github-dark' } },
  themeConfig: {
    logo: '/favicon.svg',
    nav: [{ text: 'Trang chủ', link: '/' }, { text: 'Đọc sách', link: '/01-mo-dau' }],
    sidebar: [{ text: 'Nội dung', items: chapters.map(([link, text]) => ({ text, link })) }],
    outline: { level: [2, 3], label: 'Trong chương này' },
    search: { provider: 'local' },
    docFooter: { prev: 'Chương trước', next: 'Chương sau' },
    footer: { message: "Tác giả: Josh Rosso, Rich Lander, Alexander Brand, John Harris.", copyright: 'Dựng bằng book2web + VitePress.' }
  }
})
