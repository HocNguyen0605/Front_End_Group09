export interface SubCategory {
  slug: string;
  name: string;
}

export interface Category {
  slug: string;
  name: string;
  rss: string;
  children?: SubCategory[];
  eventTopics?: string[];
}

export const CATEGORIES: Category[] = [
  {
    slug: "trang-chu",
    name: "Trang chủ",
    rss: "https://dantri.com.vn/rss/home.rss",
  },
  {
    slug: "tin-moi-nhat",
    name: "Mới nhất",
    rss: "https://dantri.com.vn/rss/tin-moi-nhat.rss",
  },
  {
    slug: "thoi-su",
    name: "Thời sự",
    rss: "https://dantri.com.vn/rss/thoi-su.rss",
    children: [
      { slug: "chinh-tri", name: "Chính trị" },
      { slug: "dua-nghi-quyet-cua-dang-vao-cuoc-song", name: "Đưa nghị quyết của Đảng vào cuộc sống" },
      { slug: "bau-cu-dai-bieu-quoc-hoi", name: "Bầu cử đại biểu Quốc hội" },
      { slug: "hoc-tap-bac", name: "Học tập Bác" },
      { slug: "moi-truong", name: "Môi trường" },
      { slug: "giao-thong", name: "Giao thông" },
      { slug: "nong-tren-mang", name: "Nóng trên mạng" },
    ],
  },
  {
    slug: "the-gioi",
    name: "Thế giới",
    rss: "https://dantri.com.vn/rss/the-gioi.rss",
    children: [
      { slug: "quan-su", name: "Quân sự" },
      { slug: "phan-tich-binh-luan", name: "Phân tích - Bình luận" },
      { slug: "the-gioi-do-day", name: "Thế giới đó đây" },
      { slug: "kieu-bao", name: "Kiều bào" },
    ],
  },
  {
    slug: "doi-song",
    name: "Đời sống",
    rss: "https://dantri.com.vn/rss/doi-song.rss",
    children: [
      { slug: "cong-dong", name: "Cộng đồng" },
      { slug: "thuong-luu", name: "Thượng lưu" },
      { slug: "nha-dep", name: "Nhà đẹp" },
      { slug: "gioi-tre", name: "Giới trẻ" },
      { slug: "cho-online", name: "Chợ online" },
      { slug: "xo-so", name: "Xổ số" },
      { slug: "cuoc-thi-anh-viet-nam-trong-toi", name: "Cuộc thi ảnh Việt Nam trong tôi" },
    ],
  },
  {
    slug: "the-thao",
    name: "Thể thao",
    rss: "https://dantri.com.vn/rss/the-thao.rss",
    children: [
      { slug: "bong-da", name: "Bóng đá" },
      { slug: "pickleball", name: "Pickleball" },
      { slug: "tennis", name: "Tennis" },
      { slug: "golf", name: "Golf" },
      { slug: "vo-thuat-cac-mon-khac", name: "Võ thuật - Các môn khác" },
      { slug: "hau-truong", name: "Hậu trường" },
      { slug: "the-thao-suc-ben", name: "Thể thao sức bền" },
      { slug: "lich-thi-dau", name: "Lịch thi đấu" },
    ],
  },
  {
    slug: "giao-duc",
    name: "Giáo dục",
    rss: "https://dantri.com.vn/rss/giao-duc.rss",
    children: [
      { slug: "goc-phu-huynh", name: "Góc phụ huynh" },
      { slug: "khuyen-hoc", name: "Khuyến học" },
      { slug: "guong-sang", name: "Gương sáng" },
      { slug: "giao-duc-nghe-nghiep", name: "Giáo dục - Nghề nghiệp" },
      { slug: "du-hoc", name: "Du học" },
      { slug: "tuyen-sinh", name: "Tuyển sinh" },
      { slug: "dau-an-nguoi-thay", name: "Dấu ấn người thầy" },
    ],
  },
  {
    slug: "kinh-doanh",
    name: "Kinh doanh",
    rss: "https://dantri.com.vn/rss/kinh-doanh.rss",
    children: [
      { slug: "tai-chinh", name: "Tài chính" },
      { slug: "chung-khoan", name: "Chứng khoán" },
      { slug: "doanh-nghiep", name: "Doanh nghiệp" },
      { slug: "khoi-nghiep", name: "Khởi nghiệp" },
      { slug: "tieu-dung", name: "Tiêu dùng" },
      { slug: "esg-viet-nam", name: "ESG Việt Nam" },
      { slug: "tin-buoc-cung-viet-nam", name: "Tin bước cùng Việt Nam" },
      { slug: "toan-canh-kinh-te-tu-nhan", name: "Toàn cảnh kinh tế tư nhân" },
    ],
  },
  {
    slug: "bat-dong-san",
    name: "Bất động sản",
    rss: "https://dantri.com.vn/rss/bat-dong-san.rss",
    children: [
      { slug: "du-an", name: "Dự án" },
      { slug: "thi-truong", name: "Thị trường" },
      { slug: "nha-dat", name: "Nhà đất" },
      { slug: "nhip-song-do-thi", name: "Nhịp sống đô thị" },
      { slug: "song-xanh", name: "Sống xanh" },
      { slug: "noi-that", name: "Nội thất" },
    ],
  },
  {
    slug: "giai-tri",
    name: "Giải trí",
    rss: "https://dantri.com.vn/rss/giai-tri.rss",
    children: [
      { slug: "hau-truong", name: "Hậu trường" },
      { slug: "sach-hay", name: "Sách hay" },
      { slug: "dien-anh", name: "Điện ảnh" },
      { slug: "am-nhac", name: "Âm nhạc" },
      { slug: "thoi-trang", name: "Thời trang" },
      { slug: "my-thuat-san-khau", name: "Mỹ thuật - Sân khấu" },
    ],
  },
  {
    slug: "phap-luat",
    name: "Pháp luật",
    rss: "https://dantri.com.vn/rss/phap-luat.rss",
    children: [
      { slug: "ho-so-vu-an", name: "Hồ sơ vụ án" },
      { slug: "phap-dinh", name: "Pháp đình" },
    ],
  },
  {
    slug: "suc-khoe",
    name: "Sức khỏe",
    rss: "https://dantri.com.vn/rss/suc-khoe.rss",
    children: [
      { slug: "suc-khoe-phoi", name: "Sức khỏe phổi" },
      { slug: "ung-thu", name: "Ung thư" },
      { slug: "song-khoe", name: "Sống khỏe" },
      { slug: "than-va-benh-man-tinh", name: "Thận & bệnh mạn tính" },
      { slug: "tam-soat-chan-doan", name: "Tầm soát - Chẩn đoán" },
      { slug: "sinh-san-hiem-muon", name: "Sinh sản - Hiếm muộn" },
      { slug: "ngoai-than-kinh-cot-song", name: "Ngoại thần kinh - Cột sống" },
      { slug: "cham-dut-con-dau", name: "Chấm dứt cơn đau" },
      { slug: "tu-van-y-khoa", name: "Tư vấn y khoa" },
      { slug: "thuoc-va-giai-phap-ho-tro", name: "Thuốc và giải pháp hỗ trợ" },
    ],
  },
  {
    slug: "cong-nghe",
    name: "Công nghệ",
    rss: "https://dantri.com.vn/rss/cong-nghe.rss",
    children: [
      { slug: "ai-internet", name: "AI & Internet" },
      { slug: "an-ninh-mang", name: "An ninh mạng" },
      { slug: "gia-dung-thong-minh", name: "Gia dụng thông minh" },
      { slug: "san-pham-va-cong-dong", name: "Sản phẩm & Cộng đồng" },
    ],
  },
  {
    slug: "o-to-xe-may",
    name: "Ô tô - Xe máy",
    rss: "https://dantri.com.vn/rss/o-to-xe-may.rss",
    children: [
      { slug: "thi-truong-xe", name: "Thị trường xe" },
      { slug: "chon-xe", name: "Chọn xe" },
      { slug: "xe-dien", name: "Xe điện" },
      { slug: "cham-xe", name: "Chăm xe" },
      { slug: "dien-dan-xe", name: "Diễn đàn xe" },
      { slug: "thi-ly-thuyet-bang-lai-xe", name: "Thi lý thuyết bằng lái xe" },
    ],
  },
  {
    slug: "du-lich",
    name: "Du lịch",
    rss: "https://dantri.com.vn/rss/du-lich.rss",
    children: [
      { slug: "tin-tuc", name: "Tin tức" },
      { slug: "kham-pha", name: "Khám phá" },
      { slug: "mon-ngon-diem-dep", name: "Món ngon - Điểm đẹp" },
      { slug: "tour-hay-khuyen-mai", name: "Tour hay - Khuyến mãi" },
      { slug: "video-anh", name: "Video - Ảnh" },
    ],
  },
  {
    slug: "khoa-hoc",
    name: "Khoa học",
    rss: "https://dantri.com.vn/rss/khoa-hoc.rss",
    children: [
      { slug: "the-gioi-tu-nhien", name: "Thế giới tự nhiên" },
      { slug: "vu-tru", name: "Vũ trụ" },
      { slug: "kham-pha", name: "Khám phá" },
      { slug: "khoa-hoc-va-doi-song", name: "Khoa học & đời sống" },
    ],
  },
];
