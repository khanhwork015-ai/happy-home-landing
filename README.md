# Happy Home Hotel & Coffee – landing page

Trang một mặt kể "Một ngày ở Happy Home", mobile trước, máy bàn có bản điện ảnh.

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
| Phòng | `src/data/phong.json` |
| Câu chữ từng cảnh | `src/pages/index.astro` (mảng `canh`) |

`hotline` để trống thì trang tự ghi "Sắp có". Ưu đãi và đêm nhạc tự ẩn khi qua ngày `het`.

## Trước khi ra mắt chính thức

- Bỏ thẻ `<meta name="robots" content="noindex">` trong `index.astro`.
- Đổi địa chỉ `og:image` sang tên miền chính.
- Bỏ dòng "Bản demo để xem thử".
