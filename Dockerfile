# Sử dụng Nginx để phục vụ file tĩnh
FROM nginx:alpine

# Xóa file mặc định (optional, để tránh index.html default của nginx)
RUN rm -rf /usr/share/nginx/html/*

# Copy toàn bộ file web tĩnh vào thư mục gốc của Nginx
COPY . /usr/share/nginx/html

# Mở cổng 80
EXPOSE 80

# Chạy Nginx foreground
CMD ["nginx", "-g", "daemon off;"]
