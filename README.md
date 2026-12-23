# Happy Home Hotel & Coffee – landing page

Trang một mặt kể "Một ngày ở Happy Home", mobile trước, ảnh nhiều cỡ theo từng màn hình.

## Chạy

    npm install
    npm run dev      # xem khi sửa
    npm run build    # xuất ra dist/

Đẩy lên nhánh `main` là GitHub Actions tự build và đưa lên GitHub Pages.

## Sửa nội dung

| Cần đổi | File |
| --- | --- |
| Giá, món | `src/data/menu.json` |
| Hotline, địa chỉ, ưu đãi, đêm nhạc, ngày hết hạn | `src/data/quan.json` |
| Phòng và các chấm trên hình nhìn từ trên | `src/data/phong.json` |
| Gợi ý "Hôm nay bạn đi với ai" | `src/data/goi-y.json` |
| Câu chữ các phần, hỏi đáp | `src/pages/index.astro` |

`hotline` để trống thì trang tự ghi "Sắp có". Ưu đãi và đêm nhạc tự ẩn khi qua ngày `het`.

## Trước khi ra mắt chính thức

- Bỏ thẻ `<meta name="robots" content="noindex">` trong `index.astro`.
- Đổi địa chỉ `og:image` sang tên miền chính.
- Bỏ dòng "Bản demo để xem thử".
