import * as XLSX from "xlsx";

// Import ung vien
export const downloadCandidateTemplate = () => {
  const headers = [
    "Họ tên *",
    "Giới tính * (Nam/Nữ)",
    "Ngày sinh * (DD/MM/YYYY)",
    "Nơi ở hiện tại *",
    "Trình độ * (THPT/Trung cấp/Cao đẳng/Đại học/Sau đại học/Khác)",
    "Số điện thoại *",
    "Email",
    "Nguồn * (Facebook/Website/Giới thiệu/Tự đến/Khác)",
    "Nơi ứng tuyển * (Tên chi nhánh)",
    "Vị trí ứng tuyển * (Tên vị trí)",
  ];

  const sampleData = [
    [
      "Nguyễn Văn A",
      "Nam",
      "01/01/1995",
      "Cần Thơ",
      "Đại học",
      "0909123456",
      "nguyenvana@gmail.com",
      "Facebook",
      "Cần Thơ",
      "Nhân viên kinh doanh",
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);

  // Set column width
  ws["!cols"] = headers.map(() => ({ wch: 30 }));

  // Style header row
  const headerStyle = {
    font: { bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "1677FF" } },
    alignment: { horizontal: "center" },
  };

  headers.forEach((_, idx) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: idx });
    if (ws[cellRef]) {
      ws[cellRef].s = headerStyle;
    }
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Danh sách ứng viên");
  XLSX.writeFile(wb, "template_ung_vien.xlsx");
};

// Import nhan vien
export const downloadEmployeeTemplate = () => {
  const headers = [
    // Bắt buộc
    "Họ tên *",
    "Giới tính * (Nam/Nữ)",
    "Ngày sinh * (DD/MM/YYYY)",
    "Quê quán *",
    "Dân tộc *",
    "Quốc tịch *",
    "CCCD *",
    "Ngày cấp * (DD/MM/YYYY)",
    "Nơi cấp *",
    "Địa chỉ thường trú *",
    "Số điện thoại *",
    "Email *",
    "Trình độ văn hóa * (THPT/Trung cấp/Cao đẳng/Đại học/Sau đại học/Khác)",
    "Nguồn ứng tuyển * (Facebook/Website/Giới thiệu/Tự đến/Khác)",
    "Tình trạng hôn nhân * (Độc thân/Đã kết hôn/Đã ly hôn/Góa)",
    "Chức vụ * (Tên chức vụ)",
    "Bộ phận * (Tên bộ phận)",
    "Nơi làm việc * (Tên chi nhánh)",
    "Ngày bắt đầu * (DD/MM/YYYY)",
    "Loại hợp đồng * (Tên loại hợp đồng)",
    // Không bắt buộc
    "CMND",
    "Nơi ở hiện tại",
    "MST TNCN",
    "Thông tin đăng ký MST",
    "Trình độ chuyên môn",
    "Chuyên ngành",
    "Bằng cấp khác",
    "Họ tên người thân 1",
    "Quan hệ 1 (Cha/Mẹ/Anh/Chị/Em/Vợ/Chồng/Con/Khác)",
    "SĐT khẩn cấp 1",
    "Họ tên người thân 2",
    "Quan hệ 2 (Cha/Mẹ/Anh/Chị/Em/Vợ/Chồng/Con/Khác)",
    "SĐT khẩn cấp 2",
    "Đội bán hàng",
    "Nhóm công việc",
    "Số phiếu đề nghị tuyển dụng",
    "Số thông báo quyết định",
  ];

  const sampleData = [
    [
      "Nguyễn Văn A",
      "Nam",
      "01/01/1995",
      "Cần Thơ",
      "Kinh",
      "Việt Nam",
      "123456789012",
      "01/01/2020",
      "Cục cảnh sát QLHC",
      "123 Nguyễn Văn Linh, Cần Thơ",
      "0909123456",
      "nguyenvana@gmail.com",
      "Đại học",
      "Facebook",
      "Độc thân",
      "Nhân Viên Bán Hàng",
      "Kinh Doanh",
      "Cần Thơ",
      "01/04/2026",
      "Thử Việc",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
  ws["!cols"] = headers.map(() => ({ wch: 25 }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Danh sách nhân viên");
  XLSX.writeFile(wb, "template_nhan_vien.xlsx");
};

//
