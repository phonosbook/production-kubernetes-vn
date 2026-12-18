---
title: "CHAPTER 9 Observability"
---

# CHAPTER 9 Observability

Khả năng quan sát bất kỳ hệ thống phần mềm nào là rất quan trọng. Nếu bạn không thể kiểm tra tình trạng của các ứng dụng đang chạy thì bạn không thể quản lý chúng một cách hiệu quả. Và đó là những gì chúng tôi đang giải quyết bằng khả năng quan sát: các cơ chế và hệ thống khác nhau mà chúng tôi sử dụng để hiểu tình trạng chạy phần mềm mà chúng tôi chịu trách nhiệm. Chúng ta nên thừa nhận rằng chúng ta không tuân theo định nghĩa của lý thuyết điều khiển về khả năng quan sát được trong bối cảnh này. Chúng tôi chọn sử dụng thuật ngữ này đơn giản vì nó đã trở nên phổ biến và chúng tôi muốn mọi người dễ dàng hiểu được những gì chúng tôi đang hướng tới.

Các thành phần của khả năng quan sát có thể được chia thành ba loại:

*Ghi nhật ký* Tổng hợp và lưu trữ các thông báo sự kiện được ghi lại bởi các chương trình

*Số liệu* Thu thập dữ liệu chuỗi thời gian, cung cấp dữ liệu trong bảng điều khiển và cảnh báo về dữ liệu đó

*Truy tìm* Thu thập dữ liệu cho các yêu cầu vượt qua nhiều khối lượng công việc riêng biệt trong cụm

Trong chương này, chúng tôi sẽ đề cập đến cách triển khai khả năng quan sát hiệu quả trong các nền tảng dựa trên Kubernetes để bạn có thể quản lý nền tảng và khối lượng công việc mà nền tảng đó lưu trữ trong sản xuất một cách an toàn. Trước tiên, chúng ta sẽ khám phá việc ghi nhật ký và kiểm tra các hệ thống để tổng hợp nhật ký và chuyển tiếp chúng đến chương trình phụ trợ ghi nhật ký của công ty bạn. Tiếp theo, chúng tôi sẽ đề cập đến cách thu thập số liệu, cách trực quan hóa dữ liệu đó và cách cảnh báo về dữ liệu đó.  Cuối cùng, chúng tôi sẽ đề cập đến các yêu cầu theo dõi thông qua hệ thống phân tán để hiểu rõ hơn điều gì đang xảy ra khi các ứng dụng bao gồm khối lượng công việc riêng biệt.  Hãy chuyển sang phần ghi nhật ký và đề cập đến các mô hình thường thành công ở đó.

## Cơ chế ghi nhật ký

Phần này đề cập đến các mối quan tâm về ghi nhật ký trong nền tảng dựa trên Kubernetes. Chúng tôi chủ yếu xử lý các cơ chế thu thập, xử lý và chuyển tiếp nhật ký từ các thành phần nền tảng của bạn và khối lượng công việc của đối tượng thuê sang hệ thống phụ trợ lưu trữ. Ngày xưa, phần mềm chúng tôi chạy trong quá trình sản xuất thường ghi nhật ký vào một tệp trên đĩa. Việc tổng hợp nhật ký—nếu được thực hiện—là một công việc đơn giản hơn vì có ít khối lượng công việc riêng biệt hơn và ít trường hợp của khối lượng công việc đó hơn so với các hệ thống ngày nay. Trong một thế giới được đóng gói, các ứng dụng của chúng tôi thường đăng nhập vào lỗi tiêu chuẩn và lỗi tiêu chuẩn theo cách CLI tương tác sẽ làm. Thật vậy, điều này đã được chấp nhận là phương pháp hay nhất cho phần mềm hướng dịch vụ hiện đại ngay cả trước khi vùng chứa trở nên phổ biến. Trong hệ sinh thái phần mềm gốc trên nền tảng đám mây, mỗi khối lượng công việc và phiên bản riêng biệt hơn, nhưng chúng cũng tạm thời và thường không có ổ đĩa được gắn để duy trì nhật ký—do đó chuyển từ ghi nhật ký sang đĩa.  Điều này đặt ra những thách thức trong việc thu thập, tổng hợp và lưu trữ nhật ký. Thông thường, một khối lượng công việc sẽ có nhiều bản sao và có thể có nhiều thành phần riêng biệt cần kiểm tra. Nếu không tổng hợp nhật ký tập trung, việc phân tích (xem và phân tích cú pháp) nhật ký trong trường hợp này sẽ trở nên rất tẻ nhạt, nếu không nói là thực tế là không thể. Hãy cân nhắc việc phải phân tích nhật ký cho khối lượng công việc có *hàng tá* bản sao. Trong những trường hợp này, điều cần thiết là phải có một điểm thu thập trung tâm cho phép bạn tìm kiếm các mục nhật ký trên các bản sao. Khi đề cập đến cơ chế ghi nhật ký, trước tiên chúng ta sẽ xem xét các chiến lược thu thập và định tuyến nhật ký từ khối lượng công việc được chứa trong nền tảng của bạn. Điều này bao gồm nhật ký của các tiện ích nền tảng và mặt phẳng điều khiển Kubernetes cũng như những người thuê nền tảng. Chúng tôi cũng sẽ đề cập đến nhật ký kiểm tra Máy chủ API Kubernetes cũng như Sự kiện Kubernetes trong phần này. Cuối cùng, chúng tôi sẽ giải quyết khái niệm cảnh báo theo các điều kiện được tìm thấy trong dữ liệu đã ghi và các chiến lược thay thế cho điều đó.  Chúng tôi sẽ không đề cập đến việc lưu trữ nhật ký vì hầu hết các doanh nghiệp đều có chương trình phụ trợ nhật ký mà chúng tôi sẽ tích hợp—nói chung, bản thân nền tảng dựa trên Kubernetes không phải là mối lo ngại.

### Xử lý nhật ký vùng chứa

Hãy xem ba cách xử lý nhật ký có thể được thực hiện đối với khối lượng công việc được đóng gói trong nền tảng dựa trên Kubernetes:

*Chuyển tiếp ứng dụng* Gửi nhật ký đến chương trình phụ trợ trực tiếp từ ứng dụng.

*Xử lý xe phụ* Sử dụng sidecar để quản lý nhật ký của một ứng dụng.

*Chuyển tiếp tác nhân nút* Chạy một Pod trên mỗi Nút để chuyển tiếp nhật ký của tất cả các vùng chứa trên Nút đó tới phần phụ trợ.

### Chuyển tiếp ứng dụng

Trong trường hợp này, ứng dụng cần được tích hợp với bộ lưu trữ nhật ký phụ trợ. Các nhà phát triển phải xây dựng chức năng này vào ứng dụng của họ và duy trì chức năng đó. Nếu phần phụ trợ nhật ký thay đổi, có thể sẽ cần phải cập nhật ứng dụng. Vì việc xử lý nhật ký hầu như phổ biến nên việc giảm tải việc này khỏi ứng dụng sẽ có ý nghĩa hơn nhiều.  Chuyển tiếp ứng dụng không phải là một lựa chọn tốt trong hầu hết các tình huống và hiếm khi được thấy trong môi trường sản xuất. Điều này chỉ có ý nghĩa nếu bạn có một ứng dụng kế thừa đang được di chuyển sang nền tảng dựa trên Kubernetes đã tích hợp với chương trình phụ trợ nhật ký.

### Xử lý xe phụ

Trong mô hình này, ứng dụng chạy trong một vùng chứa và ghi nhật ký vào một hoặc nhiều tệp trong bộ nhớ dùng chung cho Pod. Một vùng chứa khác trong cùng một Pod, một sidecar, đọc các nhật ký đó và xử lý chúng. Sidecar thực hiện một trong hai việc với nhật ký:

1. Chuyển tiếp chúng trực tiếp đến phần phụ trợ lưu trữ nhật ký 2. Ghi nhật ký vào lỗi tiêu chuẩn và tiêu chuẩn ra Chuyển tiếp trực tiếp đến phần phụ trợ là trường hợp sử dụng chính để xử lý nhật ký sidecar. Cách tiếp cận này không phổ biến và thường là giải pháp tạm thời trong đó nền tảng không cung cấp hệ thống tổng hợp nhật ký.

Trong các tình huống mà sidecar ghi nhật ký thành lỗi tiêu chuẩn và lỗi tiêu chuẩn, nó làm như vậy để tận dụng tính năng chuyển tiếp tác nhân Node (được đề cập trong phần tiếp theo). Đây cũng là một phương pháp không phổ biến và chỉ hữu ích nếu bạn đang chạy một ứng dụng không thể ghi nhật ký theo lỗi chuẩn và lỗi chuẩn.

**Chuyển tiếp tác nhân nút** Với tính năng chuyển tiếp tác nhân nút, khối lượng công việc xử lý nhật ký sẽ chạy trên mỗi nút trong cụm, đọc tệp nhật ký cho mỗi vùng chứa được ghi bởi thời gian chạy vùng chứa và chuyển tiếp nhật ký đến bộ lưu trữ phụ trợ.

Đây là mô hình mà chúng tôi thường khuyên dùng và cho đến nay là mô hình triển khai phổ biến nhất. Đây là một mẫu hữu ích vì:

- Có một điểm tích hợp duy nhất giữa trình chuyển tiếp nhật ký và phần phụ trợ, trái ngược với các sidecar và/hoặc ứng dụng khác nhau phải duy trì sự tích hợp đó.

**Logging Mechanics** **|** **245**

- Cấu hình lọc tiêu chuẩn hóa, đính kèm siêu dữ liệu và chuyển tiếp tới nhiều chương trình phụ trợ được tập trung hóa.
- Việc xoay vòng nhật ký được đảm nhiệm bởi thời gian chạy kubelet hoặc container. Nếu ứng dụng đang ghi các tệp nhật ký bên trong vùng chứa, thì bản thân ứng dụng hoặc sidecar (nếu có) cần xử lý việc xoay vòng nhật ký.

Các công cụ phổ biến được sử dụng để chuyển tiếp nhật ký tác nhân nút này là Fluentd và Fluent Bit. Đúng như tên gọi, chúng là những dự án có liên quan. Fluentd là phiên bản gốc, được viết chủ yếu bằng Ruby và có hệ sinh thái plug-in phong phú xung quanh nó. Fluent Bit xuất phát từ nhu cầu về một giải pháp nhẹ hơn cho các môi trường như Linux nhúng. Nó được viết bằng C và có dung lượng bộ nhớ nhỏ hơn nhiều so với Fluentd, nhưng nó không có sẵn nhiều plug-in.

Hướng dẫn chung mà chúng tôi cung cấp cho các kỹ sư nền tảng khi chọn công cụ chuyển tiếp và tổng hợp nhật ký là sử dụng Fluent Bit trừ khi có các phần bổ trợ dành cho Fluentd có các tính năng hấp dẫn.  Nếu bạn thấy cần tận dụng các phần bổ trợ Fluentd, hãy cân nhắc việc chạy nó dưới dạng trình tổng hợp trên toàn cụm kết hợp với Fluent Bit làm tác nhân nút.  Trong mô hình này, bạn sử dụng Fluent Bit làm tác nhân nút, được triển khai dưới dạng DaemonSet. Fluent Bit chuyển tiếp nhật ký tới Fluentd đang chạy trong cụm dưới dạng Triển khai hoặc StatefulSet.  Fluentd thực hiện gắn thẻ thêm và định tuyến nhật ký đến một hoặc nhiều chương trình phụ trợ nơi nhà phát triển truy cập chúng. Hình 9-1 minh họa mô hình này.

![Hình](/img/p268-70.jpg)

*Hình 9-1. Tổng hợp nhật ký từ các ứng dụng được đóng gói đến chương trình phụ trợ.*

Mặc dù chúng tôi thực sự thích phương pháp chuyển tiếp tác nhân nút, nhưng cũng cần chỉ ra các vấn đề tiềm ẩn khi tập trung hóa việc tổng hợp nhật ký.  Bạn đang giới thiệu một điểm lỗi trung tâm cho mỗi nút hoặc cho toàn bộ cụm nếu bạn sử dụng bộ tổng hợp toàn cụm trong ngăn xếp của mình. Nếu tác nhân nút của bạn bị sa lầy bởi một khối lượng công việc ghi nhật ký quá mức, điều đó có thể ảnh hưởng đến việc thu thập nhật ký cho tất cả khối lượng công việc trên nút đó. Nếu bạn có một trình tổng hợp toàn cụm Fluentd đang chạy dưới dạng Triển khai, thì nó sẽ là sử dụng lớp lưu trữ tạm thời trong Pod của nó làm bộ đệm. Nếu nó bị giết trước khi có thể xóa nhật ký khỏi bộ đệm của nó, bạn sẽ mất nhật ký. Vì lý do này, hãy cân nhắc việc chạy nó dưới dạng StatefulSet để những nhật ký đó không bị mất nếu Pod bị hỏng.

### Nhật ký kiểm tra Kubernetes

Phần này đề cập đến việc thu thập nhật ký kiểm tra từ API Kubernetes. Những nhật ký này cung cấp một cách để tìm ra ai đã làm gì trong cụm. Bạn sẽ muốn bật những tính năng này trong quá trình sản xuất để có thể thực hiện phân tích nguyên nhân cốt lõi trong trường hợp có sự cố. Bạn cũng có thể có các yêu cầu tuân thủ cần thiết.

Nhật ký kiểm tra được bật và định cấu hình bằng cờ trên máy chủ API. Máy chủ API cho phép bạn ghi lại nhật ký về mọi giai đoạn của mọi yêu cầu được gửi tới nó, bao gồm cả nội dung yêu cầu và phản hồi. Trên thực tế, không chắc bạn sẽ muốn *mọi* yêu cầu được ghi lại. Có rất nhiều lệnh gọi đến máy chủ API nên sẽ có một số lượng rất lớn các mục nhật ký cần lưu trữ. Bạn có thể sử dụng các quy tắc trong chính sách kiểm tra để xác định những yêu cầu và giai đoạn nào bạn muốn máy chủ API của mình ghi nhật ký. Nếu không có bất kỳ chính sách kiểm tra nào, máy chủ API sẽ không thực sự ghi bất kỳ nhật ký nào. Báo cho máy chủ API biết chính sách kiểm tra của bạn nằm trên hệ thống tệp của nút mặt phẳng điều khiển bằng cờ `--audit-policy-file`. Ví dụ 9-1 hiển thị một số quy tắc minh họa cách hoạt động của các quy tắc chính sách để bạn có thể giới hạn khối lượng thông tin nhật ký mà không loại trừ dữ liệu quan trọng.

*Ví dụ 9-1. Chính sách kiểm toán mẫu*

```
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
- level: None
  users: ["system:kube-proxy"]
  verbs: ["watch"]
  resources:
  - group: "" # core
    resources: ["endpoints", "services", "services/status"]
- level: Metadata
  resources:
  - group: ""
    resources: ["secrets", "configmaps"]
  - group: authentication.k8s.io
    resources: ["tokenreviews"]
  omitStages:
  - "RequestReceived"
- level: Request
  verbs: ["get", "list", "watch"]
  resources:
  - group: ""
  - group: "apps"
  - group: "batch"
  omitStages:
```

**Logging Mechanics** **|** **247**

```
  - "RequestReceived"
- level: RequestResponse
  resources:
  - group: ""
  - group: "apps"
  - group: "batch"
  omitStages:
  - "RequestReceived"
# Default level for all other requests.
- level: Metadata
  omitStages:
  - "RequestReceived"
```

Cấp độ kiểm tra `None` có nghĩa là máy chủ API sẽ không ghi nhật ký các sự kiện phù hợp với quy tắc này. Vì vậy, khi người dùng `system:kube-proxy` yêu cầu theo dõi trên các tài nguyên được liệt kê, sự kiện sẽ không được ghi lại.

Cấp độ `Metadata` có nghĩa là chỉ siêu dữ liệu yêu cầu mới được ghi lại.  Khi máy chủ API nhận được bất kỳ yêu cầu nào đối với các tài nguyên được liệt kê, nó sẽ ghi lại người dùng nào đã thực hiện loại yêu cầu nào đối với tài nguyên nào, chứ không phải nội dung của yêu cầu hoặc phản hồi. Giai đoạn `RequestReceived` sẽ không được ghi lại. Điều này có nghĩa là nó sẽ không ghi một mục nhật ký riêng biệt khi nhận được yêu cầu.  Nó sẽ ghi một mục nhật ký khi bắt đầu phản hồi cho một chiếc đồng hồ chạy trong thời gian dài. Nó sẽ viết một mục nhật ký sau khi hoàn thành phản hồi cho khách hàng. Và nó sẽ ghi lại bất kỳ sự hoảng loạn nào xảy ra. Nhưng sẽ bỏ qua mục nhật ký khi nhận được yêu cầu lần đầu tiên.

Cấp độ `Request` sẽ hướng dẫn máy chủ API ghi nhật ký siêu dữ liệu yêu cầu và nội dung yêu cầu, nhưng *không* nội dung phản hồi. Vì vậy, khi bất kỳ khách hàng nào gửi yêu cầu nhận, liệt kê hoặc theo dõi, phần nội dung phản hồi dài dòng có thể chứa các đối tượng đó sẽ không được ghi lại.

Cấp độ `RequestResponse` ghi lại nhiều thông tin nhất: siêu dữ liệu yêu cầu, nội dung yêu cầu và nội dung phản hồi. Quy tắc này liệt kê các nhóm API giống như quy tắc trước. Vì vậy, trên thực tế, quy tắc này nói rằng nếu một yêu cầu *không* là nhận, liệt kê hoặc theo dõi tài nguyên thuộc một trong các nhóm này, thì hãy ghi thêm nội dung phản hồi.  Trong thực tế, điều này trở thành cấp độ nhật ký mặc định cho các nhóm được liệt kê. Bất kỳ tài nguyên nào khác không khớp với các quy tắc trước đó sẽ được áp dụng mặc định này, nghĩa là bỏ qua thông báo nhật ký bổ sung khi nhận được yêu cầu và chỉ ghi nhật ký siêu dữ liệu yêu cầu cũng như nội dung yêu cầu và phản hồi bị loại trừ.

Giống như các nhật ký khác trong hệ thống của bạn, bạn sẽ muốn chuyển tiếp nhật ký kiểm tra tới một số chương trình phụ trợ.  Bạn có thể sử dụng chiến lược chuyển tiếp ứng dụng hoặc chuyển tiếp tác nhân nút mà chúng tôi đã đề cập trước đó trong chương này. Phần lớn các nguyên tắc và mô hình tương tự đều được áp dụng.

Đối với phương pháp chuyển tiếp ứng dụng, bạn có thể định cấu hình máy chủ API để gửi nhật ký trực tiếp đến chương trình phụ trợ webhook.  Trong trường hợp này, bạn thông báo cho máy chủ API bằng cờ trong đó tệp cấu hình chứa địa chỉ và thông tin xác thực để kết nối. Tệp cấu hình này sử dụng định dạng kubeconfig. Bạn sẽ cần dành chút thời gian để điều chỉnh các tùy chọn cấu hình cho bộ đệm và phân khối để đảm bảo tất cả nhật ký đều đến phần phụ trợ. Ví dụ: nếu bạn đặt kích thước bộ đệm cho số lượng sự kiện cần đệm trước khi tạo khối quá thấp và bị tràn, thì các sự kiện sẽ bị loại bỏ. Để chuyển tiếp tác nhân nút, bạn có thể yêu cầu máy chủ API ghi các tệp nhật ký vào hệ thống tệp trên nút mặt phẳng điều khiển. Bạn có thể cung cấp cờ cho máy chủ API để định cấu hình đường dẫn tệp, thời gian lưu giữ tối đa, số lượng tệp tối đa và kích thước tệp nhật ký tối đa. Trong trường hợp này, bạn có thể tổng hợp và chuyển tiếp nhật ký bằng các công cụ như Fluent Bit và Fluentd. Đây có thể là một mô hình hay để làm theo nếu bạn đang sử dụng những công cụ này để quản lý nhật ký bằng tính năng chuyển tiếp tác nhân nút đã thảo luận trước đó.

### Sự kiện Kubernetes

Trong Kubernetes, Sự kiện là tài nguyên gốc. Chúng là một cách để các thành phần nền tảng tiết lộ thông tin về những gì đã xảy ra với các đối tượng khác nhau thông qua API Kubernetes. Trên thực tế, chúng là một loại nhật ký nền tảng. Không giống như các nhật ký khác, chúng thường không được lưu trữ trong phần phụ trợ ghi nhật ký. Chúng được lưu trữ trong etcd và theo mặc định, được giữ lại trong một giờ.  Chúng được sử dụng phổ biến nhất bởi người vận hành nền tảng và người dùng khi họ muốn thu thập thông tin về các hành động được thực hiện đối với các đối tượng. Ví dụ 9-2 hiển thị các Sự kiện được cung cấp khi mô tả một Pod mới được tạo.

*Ví dụ 9-2. Các sự kiện được đưa ra cùng với mô tả Pod*

```
$ kubectl describe pod nginx-6db489d4b7-q8ppw
Name:         nginx-6db489d4b7-q8ppw
Namespace:    default
...
Events:
  Type    Reason     Age        From
  ----    ------     ----       ----
    Message
    -------
  Normal  Scheduled  <unknown>  default-scheduler
    Successfully assigned default/nginx-6db489d4b7-q8ppw
  Normal  Pulling    34s        kubelet, ip-10-0-0-229.us-east-2.compute.internal
    Pulling image "nginx"
  Normal  Pulled     30s        kubelet, ip-10-0-0-229.us-east-2.compute.internal
    Successfully pulled image "nginx"
```

**Logging Mechanics** **|** **249**

```
  Normal  Created    30s        kubelet, ip-10-0-0-229.us-east-2.compute.internal
    Created container nginx
  Normal  Started    30s        kubelet, ip-10-0-0-229.us-east-2.compute.internal
    Started container nginx
```

Bạn cũng có thể truy xuất trực tiếp các Sự kiện tương tự như trong Ví dụ 9-3. Trong trường hợp này, nó bao gồm các Sự kiện dành cho tài nguyên Bộ bản sao và Triển khai bên cạnh các Sự kiện nhóm mà chúng ta đã thấy khi mô tả tài nguyên đó.

*Ví dụ 9-3. Các sự kiện cho một namespace được truy xuất trực tiếp*

```
$ kubectl get events -n default
LAST SEEN   TYPE     REASON              OBJECT
    MESSAGE
2m5s        Normal   Scheduled           pod/nginx-6db489d4b7-q8ppw
    Successfully assigned default/nginx-6db489d4b7-q8ppw
2m5s        Normal   Pulling             pod/nginx-6db489d4b7-q8ppw
    Pulling image "nginx"
2m1s        Normal   Pulled              pod/nginx-6db489d4b7-q8ppw
    Successfully pulled image "nginx"
2m1s        Normal   Created             pod/nginx-6db489d4b7-q8ppw
    Created container nginx
2m1s        Normal   Started             pod/nginx-6db489d4b7-q8ppw
    Started container nginx
2m6s        Normal   SuccessfulCreate    replicaset/nginx-6db489d4b7
    Created pod: nginx-6db489d4b7-q8ppw
2m6s        Normal   ScalingReplicaSet   deployment/nginx
    Scaled up replica set nginx-6db489d4b7 to 1
```

Vì Sự kiện Kubernetes có sẵn thông qua API Kubernetes nên hoàn toàn có thể xây dựng tính năng tự động hóa để theo dõi và phản ứng với các Sự kiện cụ thể. Tuy nhiên, trên thực tế, chúng tôi không thấy điều này được thực hiện phổ biến. Một cách bổ sung mà bạn có thể tận dụng chúng là thông qua Trình xuất sự kiện hiển thị chúng dưới dạng số liệu. Xem “Prometheus” trên trang 251 để biết thêm về các nhà xuất khẩu Prometheus.

**Cảnh báo trên nhật ký** Nhật ký ứng dụng hiển thị thông tin quan trọng về hoạt động của phần mềm của bạn. Chúng đặc biệt có giá trị khi xảy ra những hư hỏng bất ngờ đòi hỏi phải điều tra. Điều này có thể khiến bạn tìm ra những mô hình sự kiện có thể gây ra vấn đề.  Nếu bạn thấy mình muốn thiết lập cảnh báo về Sự kiện hiển thị trong nhật ký, trước tiên hãy cân nhắc sử dụng số liệu thay thế.  Nếu bạn đưa ra các số liệu thể hiện hành vi đó, bạn có thể triển khai các quy tắc cảnh báo đối với chúng. Thông điệp tường trình ít đáng tin cậy hơn để cảnh báo vì chúng dễ bị thay đổi hơn.  Một thay đổi nhỏ đối với văn bản của thông điệp tường trình có thể vô tình làm hỏng cảnh báo sử dụng nó.

## Ý nghĩa bảo mật

Đừng quên suy nghĩ một chút về quyền truy cập của người dùng đối với các nhật ký khác nhau được tổng hợp trong phần phụ trợ của bạn. Bạn có thể không muốn mọi người có thể truy cập nhật ký kiểm tra máy chủ API sản xuất của mình.  Bạn có thể có các hệ thống nhạy cảm với thông tin mà chỉ những người dùng có đặc quyền mới có quyền truy cập.  Điều này có thể ảnh hưởng đến việc gắn thẻ nhật ký hoặc có thể cần phải sử dụng nhiều chương trình phụ trợ, ảnh hưởng đến cấu hình chuyển tiếp của bạn.

Bây giờ chúng ta đã đề cập đến các cơ chế khác nhau liên quan đến việc quản lý nhật ký từ nền tảng của bạn và đối tượng thuê của nền tảng đó, hãy chuyển sang các số liệu và cảnh báo. **Số liệu** Các dịch vụ đo lường và cảnh báo rất quan trọng đối với khả năng sử dụng của nền tảng. Số liệu cho phép chúng tôi vẽ biểu đồ dữ liệu được đo theo dòng thời gian và nhận ra sự khác biệt cho thấy hành vi không mong muốn hoặc không mong muốn.  Chúng giúp chúng tôi hiểu điều gì đang xảy ra với các ứng dụng của mình, cho chúng tôi biết liệu chúng có hoạt động như chúng tôi mong đợi hay không và cung cấp cho chúng tôi thông tin chi tiết về cách chúng tôi có thể khắc phục sự cố hoặc cải thiện cách chúng tôi quản lý khối lượng công việc của mình. Và quan trọng hơn, các số liệu cung cấp cho chúng ta những thước đo hữu ích để cảnh báo. Thông báo về lỗi hoặc tốt nhất là cảnh báo về lỗi sắp xảy ra, giúp chúng tôi có cơ hội ngăn chặn và/hoặc giảm thiểu thời gian ngừng hoạt động và lỗi.

Trong phần này, chúng tôi sẽ đề cập đến cách cung cấp số liệu và cảnh báo dưới dạng dịch vụ nền tảng bằng Prometheus. Có nhiều chi tiết đáng kể để khám phá ở đây và sẽ rất hữu ích khi tham khảo một nhóm phần mềm cụ thể khi chúng tôi làm như vậy. Điều này không có nghĩa là bạn không thể hoặc không nên sử dụng các giải pháp khác. Có nhiều trường hợp Prometheus có thể *không* là giải pháp phù hợp. Tuy nhiên, Prometheus cung cấp một mô hình tuyệt vời để giải quyết vấn đề này.  Bất kể bạn sử dụng công cụ chính xác nào, mô hình Prometheus cung cấp tài liệu tham khảo triển khai rõ ràng sẽ cho biết cách bạn tiếp cận chủ đề này.

Đầu tiên, chúng ta sẽ xem xét tổng thể Prometheus là gì, cách nó thu thập số liệu và những chức năng mà nó cung cấp. Sau đó, chúng tôi sẽ giải quyết các chủ đề phụ chung khác nhau, bao gồm lưu trữ dài hạn và trường hợp sử dụng để đẩy số liệu. Tiếp theo, chúng tôi sẽ đề cập đến việc tạo và thu thập số liệu tùy chỉnh cũng như tổ chức và liên kết bộ sưu tập số liệu trên cơ sở hạ tầng của bạn. Ngoài ra, chúng tôi sẽ đi sâu vào cảnh báo và sử dụng các số liệu cho dữ liệu phản hồi và khoản bồi hoàn có thể thực hiện được.  Cuối cùng, chúng tôi sẽ chia nhỏ từng thành phần khác nhau trong ngăn xếp Prometheus và minh họa cách chúng khớp với nhau.

### Prometheus

Prometheus là một công cụ đo lường nguồn mở đã trở thành giải pháp nguồn mở phổ biến cho các nền tảng dựa trên Kubernetes.  Các thành phần của mặt phẳng điều khiển hiển thị các số liệu của Prometheus và hầu như mọi cụm sản xuất đều sử dụng trình xuất Prometheus để lấy số liệu từ những thứ như các nút cơ bản. Nhờ đó, nhiều doanh nghiệp các hệ thống như Datadog, New Relic và VMware Tanzu Observability hỗ trợ sử dụng các số liệu Prometheus.

Số liệu Prometheus chỉ đơn giản là một định dạng chuẩn cho dữ liệu chuỗi thời gian mà bất kỳ hệ thống nào thực sự có thể sử dụng. Prometheus sử dụng mô hình thu thập thông tin theo đó nó thu thập số liệu từ các mục tiêu. Vì vậy, các ứng dụng và cơ sở hạ tầng thường không *gửi* số liệu đi bất cứ đâu mà hiển thị chúng ở điểm cuối mà từ đó Prometheus có thể lấy chúng. Mô hình này loại bỏ trách nhiệm của ứng dụng trong việc biết bất kỳ điều gì về hệ thống số liệu ngoài định dạng trình bày dữ liệu.

Mô hình thu thập dữ liệu này để thu thập số liệu, khả năng xử lý lượng lớn dữ liệu, việc sử dụng nhãn trong mô hình dữ liệu và Ngôn ngữ truy vấn Prometheus (PromQL) khiến nó trở thành một công cụ số liệu tuyệt vời cho môi trường gốc đám mây, động. Khối lượng công việc mới có thể dễ dàng được giới thiệu và giám sát. Hiển thị số liệu Prometheus từ một ứng dụng hoặc hệ thống, thêm cấu hình thu thập dữ liệu vào máy chủ Prometheus và sử dụng PromQL để biến dữ liệu thô thành thông tin chi tiết và cảnh báo có ý nghĩa. Đây là một số lý do cốt lõi khiến Prometheus trở thành lựa chọn phổ biến trong hệ sinh thái Kubernetes.

Prometheus cung cấp một số chức năng số liệu quan trọng:

- Thu thập số liệu từ các mục tiêu bằng cách sử dụng mô hình thu thập dữ liệu của nó
- Lưu trữ số liệu trong cơ sở dữ liệu chuỗi thời gian
- Gửi cảnh báo, thường đến Alertmanager, điều này sẽ được thảo luận sau trong chương này, dựa trên các quy tắc cảnh báo
- Hiển thị API HTTP để các thành phần khác truy cập vào số liệu được lưu trữ bởi Prometheus
- Cung cấp một bảng thông tin hữu ích để thực hiện các truy vấn số liệu đặc biệt và nhận các thông tin trạng thái khác nhau Hầu hết các nhóm sử dụng Prometheus để thu thập số liệu kết hợp với Grafana để trực quan hóa khi họ bắt đầu. Tuy nhiên, việc duy trì việc sử dụng hệ thống có tổ chức trong môi trường sản xuất có thể trở thành thách thức đối với các nhóm nhỏ hơn.  Bạn sẽ phải giải quyết vấn đề lưu trữ lâu dài các số liệu của mình, mở rộng quy mô Prometheus khi số lượng số liệu tăng lên, cũng như tổ chức liên kết các hệ thống số liệu của bạn. Không có vấn đề nào trong số này là những vấn đề tầm thường cần giải quyết và quản lý theo thời gian. Vì vậy, nếu việc duy trì ngăn xếp số liệu trở nên cồng kềnh khi hệ thống mở rộng quy mô, bạn có thể di chuyển sang một trong các hệ thống thương mại đó mà không cần thay đổi loại số liệu bạn sử dụng.

## Lưu trữ lâu dài

Điều quan trọng cần lưu ý là Prometheus không được thiết kế để lưu trữ số liệu lâu dài.  Thay vào đó, nó cung cấp hỗ trợ ghi vào các điểm cuối từ xa và có một số giải pháp có thể được sử dụng cho kiểu tích hợp này. Các câu hỏi bạn phải trả lời khi cung cấp giải pháp đo lường như một phần của nền tảng ứng dụng của bạn xoay quanh việc lưu giữ dữ liệu. Bạn có cung cấp dịch vụ lưu trữ dài hạn chỉ trong sản xuất không? Nếu vậy, bạn cung cấp khoảng thời gian lưu giữ nào ở lớp Prometheus trong môi trường không sản xuất? Bạn sẽ hiển thị các số liệu trong bộ lưu trữ dài hạn cho người dùng như thế nào? Các dự án như Thanos và Cortex cung cấp các nhóm công cụ để giúp giải quyết những vấn đề này.  Chỉ cần ghi nhớ cách người thuê nền tảng của bạn có thể tận dụng các hệ thống này và cho họ biết những chính sách lưu giữ mà họ có thể mong đợi. **Chỉ số đẩy** Không phải mọi khối lượng công việc đều phù hợp với mô hình cạo.  Trong những trường hợp này, Prometheus Pushgateway có thể được sử dụng.  Ví dụ: khối lượng công việc hàng loạt tắt khi hoàn thành công việc có thể không cho máy chủ Prometheus cơ hội thu thập tất cả số liệu trước khi nó biến mất. Trong trường hợp này, khối lượng công việc hàng loạt có thể đẩy các số liệu của nó tới Pushgateway, từ đó hiển thị các số liệu đó để máy chủ Prometheus truy xuất.  Vì vậy, nếu nền tảng của bạn hỗ trợ khối lượng công việc yêu cầu hỗ trợ này, bạn có thể sẽ cần triển khai Pushgateway như một phần của ngăn xếp số liệu của mình và xuất bản thông tin để người thuê tận dụng nó. Họ sẽ cần biết nó nằm ở đâu trong cụm và cách sử dụng API HTTP giống REST của nó.  Hình 9-2 minh họa khối lượng công việc tạm thời tận dụng thư viện máy khách Prometheus hỗ trợ đẩy các số liệu sang Pushgateway. Những số liệu đó sau đó sẽ được máy chủ Prometheus thu thập.

![Hình](/img/p275-71.jpg)

*Hình 9-2. Cổng đẩy cho khối lượng công việc phù du.*

### Số liệu tùy chỉnh

Các số liệu của Prometheus có thể được hiển thị nguyên bản bởi một ứng dụng.  Nhiều ứng dụng được phát triển riêng để chạy trên nền tảng dựa trên Kubernetes thực hiện được điều này. Ở đó là một số thư viện khách hàng được hỗ trợ chính thức cũng như một số thư viện được cộng đồng hỗ trợ. Bằng cách sử dụng những thứ này, các nhà phát triển ứng dụng của bạn có thể sẽ thấy việc hiển thị các số liệu Prometheus tùy chỉnh để thu thập dữ liệu là việc đơn giản. Điều này được đề cập sâu hơn trong Chương 14.

Ngoài ra,  *nhà xuất khẩu* có thể được sử dụng khi số liệu Prometheus không được ứng dụng hoặc hệ thống hỗ trợ nguyên bản. Các nhà xuất khẩu thu thập các điểm dữ liệu từ một ứng dụng hoặc hệ thống, sau đó hiển thị chúng dưới dạng số liệu Prometheus.  Một ví dụ phổ biến về điều này là Trình xuất nút. Nó thu thập các số liệu về phần cứng và hệ điều hành, sau đó hiển thị các số liệu đó để máy chủ Prometheus thu thập. Có những nhà xuất khẩu được cộng đồng hỗ trợ cho nhiều loại công cụ phổ biến, một số trong đó bạn có thể thấy hữu ích. Sau khi triển khai một ứng dụng hiển thị số liệu tùy chỉnh, vấn đề tiếp theo là thêm ứng dụng đó vào cấu hình có sẵn của máy chủ Prometheus.  Việc này thường được thực hiện bằng tài nguyên tùy chỉnh ServiceMonitor được Nhà điều hành Prometheus sử dụng.  Toán tử Prometheus được đề cập sâu hơn trong “Thành phần số liệu” trên trang 260, nhưng hiện tại chỉ cần biết rằng bạn có thể sử dụng tài nguyên Kubernetes tùy chỉnh để hướng dẫn toán tử tự động khám phá Dịch vụ dựa trên Không gian tên và nhãn của chúng là đủ.

Nói tóm lại, hãy trang bị phần mềm mà bạn phát triển nội bộ nếu có thể.  Phát triển hoặc tận dụng các nhà xuất khẩu ở những nơi không thể sử dụng thiết bị đo đạc gốc. Và thu thập các số liệu được hiển thị bằng cơ chế tự động phát hiện thuận tiện để cung cấp khả năng hiển thị cho hệ thống của bạn.

Mặc dù việc sử dụng nhãn trong mô hình dữ liệu Prometheus rất hiệu quả nhưng sức mạnh đi kèm với trách nhiệm. Bạn có thể tự bắn vào chân mình với họ. Nếu bạn lạm dụng nhãn, mức tiêu thụ tài nguyên của máy chủ Prometheus của bạn có thể trở nên không thể kiểm soát được.  Hãy tự làm quen với tác động của số lượng số liệu cao và xem hướng dẫn về thiết bị đo trong tài liệu của Prometheus. **Tổ chức và Liên đoàn** Việc xử lý các số liệu có thể đặc biệt đòi hỏi nhiều tính toán nên việc chia nhỏ tải tính toán này có thể giúp quản lý mức tiêu thụ tài nguyên cho máy chủ Prometheus.  Ví dụ: sử dụng một máy chủ Prometheus để thu thập số liệu cho nền tảng và sử dụng các máy chủ Prometheus khác để thu thập số liệu tùy chỉnh từ các ứng dụng hoặc số liệu nút. Điều này đặc biệt có thể áp dụng trong các cụm lớn hơn, nơi có nhiều mục tiêu cóp nhặt hơn và khối lượng số liệu lớn hơn nhiều cần xử lý.

Tuy nhiên, làm như vậy sẽ phân mảnh các vị trí mà bạn có thể xem dữ liệu này. Một cách để giải quyết vấn đề này là thông qua liên đoàn. Nói chung, liên kết đề cập đến việc hợp nhất dữ liệu và kiểm soát vào một hệ thống tập trung. Liên kết Prometheus liên quan đến việc thu thập các số liệu quan trọng từ nhiều máy chủ Prometheus khác nhau vào máy chủ Prometheus trung tâm.

Điều này được thực hiện bằng cách sử dụng cùng một mô hình thu thập dữ liệu được sử dụng để thu thập số liệu từ khối lượng công việc.  Một trong những mục tiêu mà máy chủ Prometheus có thể lấy số liệu từ một máy chủ Prometheus khác.

Điều này có thể được thực hiện trong một cụm Kubernetes duy nhất, trong số một số cụm Kubernetes hoặc cả hai. Điều này cung cấp một mô hình rất linh hoạt trong đó bạn có thể tổ chức và hợp nhất các hệ thống số liệu của mình theo cách phù hợp với các mẫu bạn sử dụng để quản lý cụm Kubernetes của mình.  Điều này bao gồm việc liên kết theo lớp hoặc tầng. Hình 9-3 cho thấy một ví dụ về máy chủ Prometheus toàn cầu quét số liệu từ các máy chủ Prometheus ở các trung tâm dữ liệu khác nhau, sau đó, lấy số liệu từ các mục tiêu trong cụm của chúng.

![Hình](/img/p277-72.jpg)

*Hình 9-3. Liên đoàn Prometheus.*

Mặc dù liên đoàn Prometheus rất mạnh mẽ và linh hoạt nhưng việc quản lý nó có thể phức tạp và nặng nề. Một sự phát triển tương đối gần đây cung cấp một cách hấp dẫn để thu thập số liệu từ tất cả các máy chủ Prometheus của bạn là Thanos, một dự án nguồn mở xây dựng các khả năng giống như liên đoàn trên Prometheus. Nó được hỗ trợ bởi Prometheus Operator và có thể được xếp lớp trên các bản cài đặt Prometheus hiện có. Cortex là một dự án đầy hứa hẹn khác trong lĩnh vực này.  Cả Thanos và Cortex đều đang ươm tạo các dự án trong CNCF.

Lập kế hoạch cẩn thận về tổ chức và liên kết các máy chủ Prometheus của bạn để hỗ trợ mở rộng quy mô và mở rộng hoạt động của bạn khi việc áp dụng nền tảng ngày càng tăng.  Hãy cân nhắc kỹ lưỡng về mô hình tiêu dùng cho người thuê. Tránh bắt họ sử dụng nhiều bảng thông tin khác nhau để truy cập số liệu về khối lượng công việc của họ. **Alerts** Prometheus sử dụng các quy tắc cảnh báo để tạo cảnh báo từ các số liệu. Khi cảnh báo được kích hoạt, cảnh báo thường sẽ được gửi đến phiên bản Alertmanager đã được định cấu hình. Việc triển khai Alertmanager và định cấu hình Prometheus để gửi thông báo đến nó là điều không hề dễ dàng khi sử dụng Trình điều hành Prometheus. Alertmanager sẽ xử lý cảnh báo và tích hợp với hệ thống nhắn tin để giúp các kỹ sư của bạn nhận thức được vấn đề.  Hình 9-4 minh họa việc sử dụng các máy chủ Prometheus riêng biệt cho mặt phẳng điều khiển nền tảng và các ứng dụng của người thuê nhà.  Cả hai đều sử dụng Alertmanager chung để xử lý cảnh báo và thông báo cho người nhận.

![Hình](/img/p278-73.jpg)

*Hình 9-4. Thành phần cảnh báo.*

Nói chung, hãy cẩn thận để không *quá* cảnh báo. Cảnh báo quan trọng quá mức sẽ làm kiệt sức các kỹ sư đang trực của bạn và tiếng ồn của các kết quả dương tính giả có thể át đi các sự kiện quan trọng thực sự. Vì vậy, hãy dành thời gian để điều chỉnh cảnh báo của bạn sao cho hữu ích. Thêm mô tả hữu ích vào chú thích trên cảnh báo để khi các kỹ sư được cảnh báo về một vấn đề, họ có một số ngữ cảnh hữu ích để hiểu tình huống đó. Hãy cân nhắc việc đưa các liên kết tới sổ tay hướng dẫn hoặc các tài liệu khác có thể hỗ trợ giải quyết sự cố được cảnh báo. Ngoài các cảnh báo cho nền tảng, hãy xem xét cách hiển thị cảnh báo cho người thuê của bạn để họ có thể thiết lập cảnh báo về các số liệu cho ứng dụng của họ. Điều này liên quan đến việc cung cấp cho họ các cách để thêm các quy tắc cảnh báo vào Prometheus, được đề cập nhiều hơn trong “Thành phần số liệu” trên trang 260. Nó cũng bao gồm việc thiết lập cơ chế thông báo thông qua Alertmanager để các nhóm ứng dụng được cảnh báo theo các quy tắc họ đặt ra.

**Công tắc của người chết**

Một cảnh báo đặc biệt đáng được giải quyết vì nó có thể áp dụng được trên toàn cầu và đặc biệt quan trọng. Điều gì xảy ra nếu số liệu và hệ thống cảnh báo của bạn không hoạt động? Bạn sẽ nhận được thông báo về sự kiện *đó* bằng cách nào? Trong trường hợp này, bạn cần thiết lập một cảnh báo sẽ kích hoạt định kỳ trong điều kiện hoạt động bình thường và nếu những cảnh báo đó dừng lại, sẽ kích hoạt một cảnh báo quan trọng để cho phép khi gọi điện biết các chỉ số và/hoặc hệ thống cảnh báo của bạn đang ngừng hoạt động.  PagerDuty có một tiện ích tích hợp mà họ gọi là *Snitch* của Dead Man cung cấp tính năng này. Ngoài ra, bạn có thể thiết lập giải pháp tùy chỉnh với cảnh báo webhook cho hệ thống bạn cài đặt. Bất kể chi tiết triển khai là gì, hãy đảm bảo bạn được thông báo khẩn cấp nếu hệ thống cảnh báo của bạn ngoại tuyến.

## Hồi trả và bồi hoàn

*Hiển thị lại* là thuật ngữ thường được sử dụng để mô tả việc sử dụng tài nguyên của một đơn vị tổ chức hoặc khối lượng công việc của đơn vị đó. *Hoàn tiền* là sự liên kết giữa chi phí với việc sử dụng tài nguyên đó. Đây là những ví dụ hoàn hảo về cách biểu đạt dữ liệu số liệu có ý nghĩa và có thể thực hiện được. Kubernetes mang đến cơ hội quản lý linh hoạt cơ sở hạ tầng điện toán được các nhóm phát triển ứng dụng sử dụng. Nếu khả năng sẵn có này không được quản lý tốt, bạn có thể thấy tình trạng mở rộng cụm và sử dụng tài nguyên kém.  Sẽ rất có lợi cho doanh nghiệp nếu hợp lý hóa quy trình triển khai cơ sở hạ tầng và khối lượng công việc để đạt hiệu quả. Tuy nhiên, việc tinh giản này cũng có thể dẫn đến lãng phí. Vì lý do này, nhiều tổ chức yêu cầu các nhóm và ngành nghề kinh doanh của họ phải chịu trách nhiệm về việc sử dụng bằng tính năng phản hồi và yêu cầu bồi hoàn.

Để có thể thu thập các số liệu liên quan, khối lượng công việc cần được gắn nhãn bằng nội dung nào đó hữu ích như tên hoặc mã nhận dạng “nhóm” hoặc “chủ sở hữu”.  Chúng tôi khuyên bạn nên thiết lập một hệ thống tiêu chuẩn hóa cho việc này trong tổ chức của mình và sử dụng biện pháp kiểm soát tiếp nhận để thực thi việc sử dụng nhãn đó trên tất cả các Pod được người thuê nền tảng triển khai. Đôi khi có các phương pháp hữu ích khác để xác định khối lượng công việc, chẳng hạn như theo Không gian tên, nhưng nhãn là linh hoạt nhất. Có hai cách tiếp cận chung để triển khai showback:

*Yêu cầu* Yêu cầu dựa trên tài nguyên mà nhóm dự trữ với các yêu cầu tài nguyên được xác định cho từng vùng chứa trong Nhóm.

*Tiêu thụ* Mức tiêu thụ dựa trên những gì một nhóm thực sự tiêu thụ thông qua các yêu cầu tài nguyên *hoặc* mức sử dụng thực tế, tùy theo mức nào cao hơn.

### Hiển thị theo yêu cầu

Phương pháp dựa trên yêu cầu tận dụng các yêu cầu tài nguyên tổng hợp được xác định bởi khối lượng công việc.  Ví dụ: nếu Triển khai có 10 bản sao yêu cầu 1 lõi CPU cho mỗi bản sao thì nó được coi là đã sử dụng 10 lõi trên mỗi đơn vị thời gian đang chạy. Trong mô hình này, nếu một khối lượng công việc vượt quá yêu cầu của nó và sử dụng trung bình 1,5 lõi trên mỗi bản sao, thì khối lượng công việc đó sẽ nhận được các tài nguyên đó miễn phí; 5 lõi bổ sung đó được sử dụng nhiều hơn các yêu cầu tài nguyên của nó *không* được tính vào khối lượng công việc. Cách tiếp cận này thuận lợi ở chỗ nó dựa trên những gì bộ lập lịch có thể gán cho các nút trong cụm. Bộ lập lịch coi các yêu cầu tài nguyên là dung lượng dự trữ trên một nút. Nếu một nút có tài nguyên dự phòng hiện không được sử dụng và khối lượng công việc sẽ bùng nổ để sử dụng tài nguyên đó nếu không thì dung lượng chưa được sử dụng, khối lượng công việc đó sẽ nhận được những tài nguyên đó miễn phí. Đường liền nét trong Hình 9-5 biểu thị tài nguyên CPU được phân bổ cho khối lượng công việc bằng phương pháp này. Mức tiêu thụ vượt mức yêu cầu *không* được tính.

![Hình](/img/p280-74.jpg)

*Hình 9-5. Hiển thị dựa trên yêu cầu của CPU.*

**Hiệu quả theo mức tiêu thụ** Trong mô hình dựa trên mức tiêu thụ, một khối lượng công việc sẽ được chỉ định mức sử dụng các yêu cầu tài nguyên  *hoặc* mức sử dụng thực tế của nó, tùy theo mức nào cao hơn. Với cách tiếp cận này, nếu một khối lượng công việc thường xuyên và liên tục sử dụng nhiều hơn tài nguyên được yêu cầu thì khối lượng công việc đó sẽ được chứng minh là đã sử dụng những tài nguyên mà nó thực sự tiêu thụ.  Cách tiếp cận này sẽ loại bỏ động cơ có thể có để đánh lừa hệ thống bằng cách đặt yêu cầu tài nguyên ở mức thấp.  Điều này có nhiều khả năng dẫn đến tranh chấp tài nguyên trên các nút được cam kết quá mức. Đường liền nét trong Hình 9-6 biểu thị tài nguyên CPU được phân bổ cho khối lượng công việc bằng phương pháp dựa trên mức tiêu thụ này.  Trong trường hợp này, mức tiêu thụ vượt mức yêu cầu sẽ được tính.

![Hình](/img/p281-75.jpg)

*Hình 9-6. Hiển thị dựa trên mức tiêu thụ CPU khi tăng đột biến các yêu cầu trên.*

Trong “Thành phần số liệu” trên trang 260, chúng tôi sẽ đề cập đến kube-state-metrics, một dịch vụ nền tảng hiển thị các số liệu liên quan đến tài nguyên Kubernetes.  Nếu sử dụng số liệu kube-state- như một phần của ngăn xếp số liệu, bạn sẽ có sẵn các số liệu sau cho các yêu cầu tài nguyên:

```
• Bộ xử lý: kube_pod_container_resource_requests
```

```
• Bộ nhớ:kube_pod_container_resource_requests_memory_bytes
```

Việc sử dụng tài nguyên có thể đạt được bằng các số liệu sau:

```
• Bộ xử lý:container_cpu_usage_seconds_total
```

```
• Bộ nhớ:container_memory_usage_bytes
```

Cuối cùng, đối với phần hiển thị, bạn nên quyết định xem nên sử dụng CPU hay bộ nhớ để xác định phần hiển thị cho khối lượng công việc.  Để làm điều này, hãy tính phần trăm tổng tài nguyên cụm được tiêu thụ bởi một khối lượng công việc cho cả CPU và bộ nhớ.  Giá trị cao hơn sẽ được áp dụng vì nếu một cụm hết bộ nhớ CPU  *hoặc* thì cụm đó không thể lưu trữ nhiều khối lượng công việc hơn.  Ví dụ: nếu một khối lượng công việc sử dụng 1% CPU cụm và 3% bộ nhớ cụm thì đó là sử dụng hiệu quả 3% cụm vì một cụm không còn bộ nhớ nữa sẽ không thể lưu trữ thêm bất kỳ khối lượng công việc nào.  Điều này cũng sẽ giúp thông báo liệu bạn có nên sử dụng các cấu hình nút khác nhau để phù hợp với khối lượng công việc mà chúng lưu trữ hay không, điều này sẽ được thảo luận trong “Cơ sở hạ tầng” ở trang 35.

### Hoàn tiền

Sau khi chúng tôi giải quyết vấn đề khiếu nại, việc hoàn tiền sẽ có thể thực hiện được vì chúng tôi có các số liệu để áp dụng chi phí.  Chi phí cho máy thường sẽ khá đơn giản nếu sử dụng nhà cung cấp đám mây công cộng. Nó có thể phức tạp hơn một chút nếu bạn mua phần cứng của riêng mình, nhưng bằng cách này hay cách khác, bạn cần đưa ra hai giá trị chi phí:

- Chi phí trên một đơn vị thời gian cho CPU
- Chi phí cho mỗi đơn vị thời gian cho bộ nhớ

Áp dụng những chi phí này vào giá trị trả lại đã xác định và bạn có một mô hình để tính phí nội bộ cho người thuê nền tảng của mình.

### Mạng và lưu trữ

Cho đến nay, chúng ta đã xem xét phản hồi và yêu cầu bồi hoàn đối với cơ sở hạ tầng điện toán được khối lượng công việc sử dụng. Điều này bao gồm phần lớn các trường hợp sử dụng mà chúng tôi đã thấy trong lĩnh vực này. Tuy nhiên, có những khối lượng công việc tiêu tốn đáng kể băng thông mạng và dung lượng lưu trữ trên đĩa. Cơ sở hạ tầng này có thể đóng góp đáng kể vào chi phí thực sự của việc chạy một số ứng dụng và cần được xem xét trong những trường hợp đó.  Mô hình phần lớn sẽ giống nhau: thu thập các số liệu liên quan và sau đó quyết định xem nên tính phí theo tài nguyên dự trữ, tiêu thụ hay kết hợp cả hai. Cách bạn thu thập những số liệu đó sẽ phụ thuộc vào hệ thống được sử dụng cho cơ sở hạ tầng này. Tại thời điểm này, chúng tôi đã đề cập đến cách Prometheus hoạt động và các chủ đề chung mà bạn nên nắm bắt trước khi đi sâu vào chi tiết về các thành phần được triển khai. Tiếp theo là chuyến tham quan các thành phần thường được sử dụng trong ngăn xếp số liệu Prometheus. **Thành phần số liệu** Trong phần này, chúng ta sẽ xem xét các thành phần theo cách tiếp cận được sử dụng rất phổ biến để triển khai và quản lý ngăn xếp số liệu. Chúng tôi cũng sẽ đề cập đến một số công cụ quản lý mà bạn có thể sử dụng và cách tất cả các phần khớp với nhau. Hình 9-7 minh họa cấu hình chung của các thành phần trong ngăn xếp số liệu Prometheus. Nó không bao gồm Toán tử Prometheus, một tiện ích để triển khai và quản lý ngăn xếp này, chứ không phải là một phần của chính ngăn xếp. Sơ đồ này bao gồm một số thành phần tự động điều chỉnh tỷ lệ để minh họa vai trò của Prometheus Adapter, mặc dù việc tự động điều chỉnh tỷ lệ không được đề cập ở đây. Xem Chương 13 để biết chi tiết về chủ đề đó.

![Hình](/img/p283-76.jpg)

*Hình 9-7. Các thành phần phổ biến trong ngăn xếp chỉ số Prometheus.*

**Nhà điều hành Prometheus** Nhà điều hành Prometheus là nhà điều hành Kubernetes giúp triển khai và quản lý các thành phần khác nhau của hệ thống số liệu Kubernetes cho chính nền tảng cũng như khối lượng công việc của đối tượng thuê. Để biết thêm thông tin về toán tử Kubernetes nói chung, hãy xem “Mẫu toán tử” trên trang 317. Toán tử Prometheus sử dụng một số tài nguyên tùy chỉnh đại diện cho máy chủ Prometheus: triển khai Alertmanager, cấu hình trích xuất thông báo cho Prometheus về các mục tiêu cần trích xuất số liệu và các quy tắc để ghi lại số liệu và cảnh báo về chúng.  Điều này giúp giảm đáng kể công sức trong việc triển khai và định cấu hình máy chủ Prometheus trong nền tảng của bạn. Các tài nguyên tùy chỉnh này rất hữu ích cho các kỹ sư nền tảng nhưng cũng có thể cung cấp giao diện rất quan trọng cho người thuê nền tảng của bạn. Nếu họ yêu cầu một máy chủ Prometheus chuyên dụng, họ có thể đạt được điều đó bằng cách gửi tài nguyên Prometheus tới Không gian tên của họ. Nếu họ cần thêm quy tắc cảnh báo vào máy chủ Prometheus hiện có, họ có thể làm như vậy bằng tài nguyên PrometheusRule. Dự án kube-prometheus có liên quan là nơi tuyệt vời để bắt đầu sử dụng Toán tử Prome‐ theus. Nó cung cấp một tập hợp các bảng kê khai cho một ngăn xếp số liệu hoàn chỉnh. Nó bao gồm các cấu hình bảng điều khiển Grafana để hiển thị trực quan hữu ích ngay lập tức, rất tiện dụng. Nhưng hãy coi nó như một nơi để bắt đầu và tìm hiểu hệ thống để bạn có thể tạo khuôn mẫu cho phù hợp với yêu cầu của mình để khi đi vào sản xuất, bạn có thể tự tin rằng mình có các số liệu và cảnh báo toàn diện cho hệ thống của mình. Phần còn lại của phần này bao gồm các thành phần bạn sẽ nhận được khi triển khai kube-prometheus để bạn có thể hiểu rõ ràng và tùy chỉnh các thành phần này cho nhu cầu của mình.

**Máy chủ Prometheus** Với Toán tử Prometheus trong cụm của mình, bạn có thể tạo tài nguyên tùy chỉnh Prometheus để nhắc nhà điều hành tạo StatefulSet mới cho máy chủ Prometheus. Ví dụ 9-4 là một bản kê khai mẫu cho tài nguyên Prometheus.

*Ví dụ 9-4. Mẫu bảng kê khai Prometheus*

```
apiVersion: monitoring.coreos.com/v1
kind: Prometheus
metadata:
  name: platform
  namespace: platform-monitoring
  labels:
    monitor: platform
    owner: platform-engineering
spec:
  alerting:
    alertmanagers:
    - name: alertmanager-main
      namespace: platform-monitoring
      port: web
  image: quay.io/prometheus/prometheus:v2.20.0
  nodeSelector:
    kubernetes.io/os: linux
  replicas: 2
  resources:
    requests:
      memory: 400Mi
  ruleSelector:
    matchLabels:
      monitor: platform
      role: alert-rules
  securityContext:
    fsGroup: 2000
    runAsNonRoot: true
    runAsUser: 1000
  serviceAccountName: platform-prometheus
  version: v2.20.0
  serviceMonitorSelector:
```

```
    matchLabels:
      monitor: platform
```

Thông báo cấu hình của Prometheus về nơi gửi thông báo.

Hình ảnh vùng chứa để sử dụng cho Prometheus.

Thông báo cho Người vận hành Prometheus biết PrometheusRules nào áp dụng cho máy chủ Prometheus này.  Mọi PrometheusRule được tạo bằng nhãn hiển thị ở đây sẽ được áp dụng cho máy chủ Prometheus này.

Điều này thực hiện tương tự đối với ServiceMonitors giống như `ruleSelector` thực hiện đối với Prome‐ theusRules.  Mọi tài nguyên ServiceMonitor có nhãn này sẽ được sử dụng để thông báo cấu hình Scrape cho máy chủ Prometheus này.

Tài nguyên tùy chỉnh Prometheus cho phép người vận hành nền tảng dễ dàng triển khai các máy chủ Prometheus để thu thập số liệu.  Như đã đề cập trong “Tổ chức và Liên kết” trên trang 254, có thể hữu ích khi phân chia tải thu thập và xử lý số liệu cho nhiều hoạt động triển khai Prometheus trong bất kỳ cụm nhất định nào. Mô hình này được kích hoạt nhờ khả năng quay máy chủ Prometheus bằng tài nguyên Kubernetes tùy chỉnh. Trong một số trường hợp sử dụng, khả năng khởi động máy chủ Prometheus bằng Prometheus Operator cũng rất hữu ích để hiển thị cho những người thuê nền tảng. Ứng dụng của nhóm có thể phát ra một lượng lớn số liệu làm choáng ngợp các máy chủ Prometheus hiện có. Và bạn có thể muốn đưa việc thu thập và xử lý số liệu của nhóm vào ngân sách tài nguyên của nhóm, do đó, việc có máy chủ Prometheus chuyên dụng trong Không gian tên của họ có thể là một mô hình hữu ích. Không phải nhóm nào cũng thích cách tiếp cận này, nơi họ triển khai và quản lý tài nguyên Prometheus của riêng mình. Nhiều người có thể yêu cầu trừu tượng hóa thêm các chi tiết, nhưng đó là một lựa chọn nên cân nhắc. Nếu sử dụng mô hình này, đừng giảm bớt sự phức tạp gia tăng mà mô hình này sẽ mang lại cho các bảng thông tin và cảnh báo về các số liệu được thu thập cũng như cho việc liên kết và lưu trữ dài hạn. Triển khai máy chủ Prometheus là một chuyện, nhưng việc quản lý cấu hình liên tục cho chúng lại là chuyện khác. Để làm được điều này, Prometheus Operator có các tài nguyên tùy chỉnh khác, phổ biến nhất là ServiceMonitor. Khi bạn tạo tài nguyên ServiceMonitor, Người vận hành Prometheus sẽ phản hồi bằng cách cập nhật cấu hình Scrap của máy chủ Prometheus có liên quan. Ví dụ 9-5 hiển thị ServiceMonitor sẽ tạo cấu hình Scrap cho Prometheus để thu thập số liệu từ máy chủ API Kubernetes.

*Ví dụ 9-5. Tệp kê khai mẫu cho tài nguyên ServiceMonitor*

```
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
```

```
  labels:
    k8s-app: apiserver
    monitor: platform
  name: kube-apiserver
  namespace: platform-monitoring
spec:
  endpoints:
  - bearerTokenFile: /var/run/secrets/kubernetes.io/serviceaccount/token
    interval: 30s
    port: https
    scheme: https
    tlsConfig:
      caFile: /var/run/secrets/kubernetes.io/serviceaccount/ca.crt
      serverName: kubernetes
  jobLabel: component
  namespaceSelector:
    matchNames:
    - default
  selector:
    matchLabels:
      component: apiserver
      provider: kubernetes
```

Đây là nhãn được đề cập đến trong Ví dụ 9-1 của tệp kê khai `Prometheus` bởi `serviceMonitorSelector`.

`endpoints` cung cấp cấu hình về cổng sẽ sử dụng và cách kết nối với các phiên bản mà Prometheus sẽ lấy số liệu từ đó. Ví dụ này hướng dẫn Prometheus kết nối bằng HTTPS và cung cấp Tổ chức phát hành chứng chỉ cũng như tên máy chủ để xác minh điểm cuối kết nối.

Theo thuật ngữ của Prometheus, “công việc” là tập hợp các phiên bản của một dịch vụ. Ví dụ: một apiserver riêng lẻ là một “phiên bản”.  Tất cả các apiservers trong cụm cùng nhau tạo thành một “công việc”.  Trường này cho biết nhãn nào chứa tên sẽ được sử dụng cho công việc trong Prometheus. Trong trường hợp này công việc sẽ là `apiserver`.

`namespaceSelector` hướng dẫn Prometheus trong đó Không gian tên tìm kiếm Dịch vụ để lấy số liệu cho mục tiêu này.

`selector` cho phép khám phá dịch vụ bằng nhãn trên Dịch vụ Kubernetes. Nói cách khác, bất kỳ Dịch vụ nào (trong Không gian tên mặc định) chứa các nhãn được chỉ định sẽ được sử dụng để tìm các mục tiêu để lấy số liệu từ đó.

Các cấu hình Scrap trong máy chủ Prometheus cũng có thể được quản lý bằng tài nguyên PodMonitor để giám sát các nhóm Pod (ngược lại với Dịch vụ với ServiceMonitor), cũng như tài nguyên Thăm dò để theo dõi Mục nhập hoặc mục tiêu tĩnh.

Tài nguyên PrometheusRule hướng dẫn người vận hành tạo tệp quy tắc cho Prometheus chứa các quy tắc để ghi lại số liệu và cảnh báo về số liệu. Ví dụ 9-6 cho thấy một ví dụ về bảng kê khai PrometheusRule chứa quy tắc ghi và quy tắc cảnh báo.  Các quy tắc này sẽ được đưa vào Bản đồ cấu hình và được gắn vào Pod/s của máy chủ Prometheus.

*Ví dụ 9-6. Tệp kê khai mẫu cho tài nguyên PrometheusRule*

```
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  labels:
    monitor: platform
    role: alert-rules
  name: sample-rules
  namespace: platform-monitoring
spec:
  groups:
  - name: kube-apiserver.rules
    rules:
    - expr: |
        sum by (code,resource) (rate(
            apiserver_request_total{job="apiserver",verb=~"LIST|GET"}[5m]
        ))
      labels:
        verb: read
      record: code_resource:apiserver_request_total:rate5m
  - name: kubernetes-apps
    rules:
    - alert: KubePodNotReady
      annotations:
        description: Pod {{ $labels.namespace }}/{{ $labels.pod }} has been in a
          non-ready state for longer than 15 minutes.
        summary: Pod has been in a non-ready state for more than 15 minutes.
      expr: |
        sum by (namespace, pod) (
          max by(namespace, pod) (
            kube_pod_status_phase{job="kube-state-metrics", phase=~"Pending|Unknown"}
          ) * on(namespace, pod) group_left(owner_kind) topk by(namespace, pod) (
            1, max by(namespace, pod, owner_kind) (kube_pod_owner{owner_kind!="Job"})
          )
        ) > 0
      for: 15m
      labels:
        severity: warning
```

Đây là nhãn được đề cập đến trong Ví dụ 9-1 của tệp kê khai `Prometheus` bởi `ruleSelector`.

Đây là ví dụ về quy tắc ghi lại tổng số yêu cầu LIST và GET tới tất cả các phiên bản máy chủ Kubernetes API trong khoảng thời gian 5 phút. Nó sử dụng biểu thức trên số liệu `apiserver_request_total` do máy chủ API hiển thị và lưu trữ số liệu mới có tên là `code_resource:apiserver_request_total:rate5m`.

Sau đây là quy tắc cảnh báo sẽ nhắc Prometheus gửi cảnh báo nếu bất kỳ Pod nào bị kẹt ở trạng thái chưa sẵn sàng trong hơn 15 phút.

Việc sử dụng Prometheus Operator và các tài nguyên tùy chỉnh này để quản lý máy chủ Prometheus cũng như cấu hình của chúng đã được chứng minh là một mô hình rất hữu ích và đã trở nên rất phổ biến trong lĩnh vực này. Nếu bạn đang sử dụng Prometheus làm công cụ đo lường chính của mình thì chúng tôi khuyên bạn nên sử dụng nó. **Alertmanager** Thành phần chính tiếp theo là Alertmanager. Đây là khối lượng công việc riêng biệt, riêng biệt xử lý cảnh báo và định tuyến chúng đến người nhận tạo thành phương tiện liên lạc cho các kỹ sư đang làm việc. Prometheus có các quy tắc cảnh báo nhắc Prometheus đưa ra các cảnh báo để đáp ứng với các điều kiện có thể đo lường được. Những cảnh báo đó sẽ được gửi đến Alertmanager, nơi chúng được nhóm và loại bỏ trùng lặp để con người không nhận được vô số cảnh báo khi xảy ra tình trạng ngừng hoạt động ảnh hưởng đến nhiều bản sao hoặc thành phần. Sau đó, thông báo sẽ được gửi qua bộ thu được cấu hình. Người nhận là các hệ thống thông báo được hỗ trợ, chẳng hạn như email, Slack hoặc PagerDuty. Nếu bạn muốn triển khai hệ thống thông báo tùy chỉnh hoặc không được hỗ trợ, Alertmanager có trình thu webhook cho phép bạn cung cấp URL để Alertmanager sẽ gửi yêu cầu POST có tải trọng JSON.

Khi sử dụng Trình điều khiển Prometheus, Trình quản lý cảnh báo mới có thể được triển khai cùng với một bảng kê khai, như trong Ví dụ 9-7.

*Ví dụ 9-7. Tệp kê khai mẫu cho tài nguyên Alertmanager*

```
apiVersion: monitoring.coreos.com/v1
kind: Alertmanager
metadata:
  labels:
    alertmanager: main
  name: main
  namespace: platform-monitoring
spec:
  image: quay.io/prometheus/alertmanager:v0.21.0
  nodeSelector:
    kubernetes.io/os: linux
  replicas: 2
  securityContext:
    fsGroup: 2000
```

```
    runAsNonRoot: true
    runAsUser: 1000
  serviceAccountName: alertmanager-main
  version: v0.21.0
```

Nhiều bản sao có thể được yêu cầu triển khai Alertmanager ở cấu hình có tính sẵn sàng cao.

Mặc dù tài nguyên tùy chỉnh này cung cấp cho bạn các phương pháp rất thuận tiện để triển khai các phiên bản Alertmanager, nhưng rất hiếm khi cần triển khai nhiều Alertmanager trong một cụm, đặc biệt vì nó có thể được triển khai trong cấu hình có tính sẵn sàng cao. Bạn có thể xem xét một Trình quản lý cảnh báo tập trung cho nhiều cụm, nhưng việc có một Cảnh báo cho mỗi cụm là điều khôn ngoan vì nó làm giảm sự phụ thuộc bên ngoài đối với bất kỳ cụm cụ thể nào. Việc tận dụng Alertmanager chung cho một cụm mang lại cơ hội cho đối tượng thuê tận dụng một tài nguyên PrometheusRule duy nhất để định cấu hình các quy tắc cảnh báo mới cho ứng dụng của họ. Trong mô hình này, mỗi máy chủ Prometheus được cấu hình để gửi thông báo đến Alertmanager của cụm.

**Grafana** Để các nhà khai thác nền tảng có thể suy luận về những gì đang xảy ra trong nền tảng phức tạp dựa trên Kubernetes, điều quan trọng là phải xây dựng biểu đồ và bảng chỉ số từ dữ liệu được lưu trữ trong Prometheus. Grafana là lớp trực quan hóa nguồn mở đã trở thành giải pháp mặc định để xem số liệu Prometheus.  Dự án kube-prometheus cung cấp nhiều bảng thông tin khác nhau để sử dụng làm cơ sở và điểm khởi đầu, chưa kể đến nhiều bảng thông tin khác có sẵn trong cộng đồng.  Và tất nhiên, bạn có quyền tự do xây dựng biểu đồ của riêng mình để hiển thị dữ liệu chuỗi thời gian từ bất kỳ hệ thống nào mà bạn quản lý như một phần của nền tảng của mình.

Trực quan hóa số liệu cũng rất quan trọng đối với các nhóm ứng dụng. Điều này liên quan đến cách bạn triển khai máy chủ Prometheus của mình. Nếu bạn đang tận dụng nhiều phiên bản Prometheus trong cụm của mình, bạn sẽ hiển thị các số liệu được thu thập cho người thuê nền tảng như thế nào? Một mặt, việc thêm bảng điều khiển Grafana vào mỗi máy chủ Prometheus có thể là một mẫu hữu ích.  Điều này có thể cung cấp sự phân tách mối quan tâm thuận tiện.  Tuy nhiên, mặt khác, nếu người dùng thấy họ phải thường xuyên đăng nhập vào nhiều bảng điều khiển riêng biệt thì điều đó có thể sẽ phức tạp. Trong trường hợp này bạn có hai lựa chọn:

- Sử dụng liên kết để thu thập số liệu từ các máy chủ khác nhau vào một máy chủ duy nhất, sau đó thêm trang tổng quan vào đó để có một nơi duy nhất truy cập số liệu cho một tập hợp hệ thống. Đây là cách tiếp cận được sử dụng với các dự án như Thanos.
- Thêm nhiều nguồn dữ liệu vào một trang tổng quan Grafana.  Trong trường hợp này, một bảng thông tin duy nhất hiển thị số liệu từ một số máy chủ Prometheus.

Lựa chọn tập trung vào việc bạn thích sự phức tạp hơn khi liên kết các phiên bản Prometheus hay quản lý các cấu hình Grafana phức tạp hơn. Ở đó là mức tiêu thụ tài nguyên bổ sung cần cân nhắc với tùy chọn máy chủ liên kết, nhưng nếu điều đó có thể chấp nhận được thì đó chủ yếu là vấn đề ưu tiên.

Nếu bạn đang sử dụng một máy chủ Prometheus duy nhất cho một cụm và người vận hành nền tảng cũng như người thuê của bạn sẽ đến cùng một nơi để lấy số liệu, bạn sẽ cần xem xét các quyền xung quanh việc xem và chỉnh sửa trang tổng quan.  Bạn có thể sẽ cần phải định cấu hình các tổ chức, nhóm và người dùng phù hợp với trường hợp sử dụng của mình.

**Nhà xuất khẩu nút** Trình xuất nút là tác nhân nút thường chạy dưới dạng Kubernetes DaemonSet và thu thập các số liệu của máy và hệ điều hành. Nó cung cấp cho bạn CPU, bộ nhớ, I/O ổ đĩa, dung lượng ổ đĩa, số liệu thống kê mạng và thông tin mô tả tệp ở cấp độ máy chủ, cùng với một số số liệu mà nó thu thập theo mặc định. Như đã đề cập trước đó, đây là một trong những ví dụ phổ biến nhất của một nhà xuất khẩu.  Hệ thống Linux không xuất số liệu Prometheus nguyên bản. Nhà xuất khẩu nút biết cách thu thập các số liệu đó từ hạt nhân và sau đó hiển thị chúng để Prometheus thu thập.  Nó rất hữu ích bất cứ khi nào bạn muốn giám sát hệ thống và phần cứng của các máy giống Unix bằng Prometheus.

### kube-state-metrics

kube-state-metrics cung cấp các số liệu liên quan đến nhiều tài nguyên Kubernetes. Về cơ bản, nó là một công cụ xuất khẩu thông tin về các tài nguyên được thu thập từ API Kubernetes. Ví dụ: kube-state-metrics hiển thị thời gian bắt đầu, trạng thái, nhãn, lớp ưu tiên, yêu cầu tài nguyên và giới hạn của Pod; tất cả thông tin mà bạn thường sử dụng `kubectl get` hoặc `kubectl describe` để thu thập. Các số liệu này có thể hữu ích để phát hiện các điều kiện quan trọng của cụm, chẳng hạn như Pod bị kẹt trong vòng lặp sự cố hoặc Không gian tên gần đạt hạn ngạch tài nguyên.

**Bộ chuyển đổi Prometheus** Bộ chuyển đổi Prometheus được đưa vào đây vì nó là một phần của ngăn xếp kube-prometheus.  Tuy nhiên, nó không phải là nhà xuất khẩu và cũng không liên quan đến chức năng cốt lõi của Prometheus. Thay vào đó, bộ điều hợp Prometheus là *máy khách* của Prometheus. Nó truy xuất các số liệu từ API Prometheus và cung cấp chúng thông qua API số liệu Kubernetes.  Điều này cho phép chức năng tự động điều chỉnh quy mô cho khối lượng công việc.  Tham khảo Chương 13 để biết thêm thông tin về tính năng tự động chia tỷ lệ. Như bạn có thể thấy, có nhiều thành phần trong hệ thống cảnh báo và số liệu cấp sản xuất. Chúng tôi đã xem xét cách thực hiện điều này với Prometheus và các mẫu được minh họa bằng ngăn xếp kube-prometheus bao gồm Toán tử Prometheus để giảm bớt công sức trong việc quản lý những mối lo ngại này. Bây giờ chúng ta đã đề cập đến việc ghi nhật ký và số liệu, hãy xem xét việc theo dõi.

## Theo dõi phân tán

Theo dõi nói chung đề cập đến một loại ghi lại sự kiện chuyên biệt theo một đường dẫn thực hiện. Mặc dù việc theo dõi có thể áp dụng cho một phần mềm duy nhất, nhưng trong phần này chúng ta sẽ xử lý việc theo dõi phân tán trải rộng trên nhiều khối lượng công việc và yêu cầu theo dõi trong kiến trúc vi dịch vụ. Các tổ chức sử dụng hệ thống phân tán được hưởng lợi rất nhiều từ công nghệ này.  Trong phần này, chúng ta sẽ thảo luận cách cung cấp tính năng theo dõi phân tán dưới dạng dịch vụ nền tảng cho nhóm ứng dụng của bạn. Một điểm khác biệt quan trọng giữa theo dõi phân tán so với ghi nhật ký và số liệu là công nghệ theo dõi giữa ứng dụng và nền tảng phải tương thích.  Miễn là ứng dụng đăng nhập vào thiết bị xuất chuẩn và thiết bị xuất chuẩn, thì các dịch vụ nền tảng để tổng hợp nhật ký sẽ không quan tâm đến cách ghi nhật ký bên trong ứng dụng. Và các số liệu phổ biến như mức tiêu thụ CPU và bộ nhớ có thể được thu thập từ khối lượng công việc mà không cần thiết bị đo chuyên dụng.  Tuy nhiên, nếu một ứng dụng được trang bị một thư viện máy khách không tương thích với hệ thống theo dõi do nền tảng cung cấp thì việc theo dõi sẽ không hoạt động. Vì lý do này, sự hợp tác chặt chẽ giữa các nhóm phát triển nền tảng và ứng dụng là rất quan trọng trong lĩnh vực này. Khi đề cập đến chủ đề theo dõi phân tán, trước tiên chúng ta sẽ xem xét các thông số kỹ thuật của OpenTracing và OpenTelemetry cùng với một số thuật ngữ được sử dụng khi thảo luận về việc theo dõi. Sau đó, chúng tôi sẽ đề cập đến các thành phần phổ biến trong các dự án phổ biến được sử dụng để theo dõi.  Sau đó, chúng ta sẽ đề cập đến công cụ ứng dụng cần thiết để cho phép theo dõi cũng như ý nghĩa của việc sử dụng lưới dịch vụ.

### OpenTracing và OpenTelemetry

OpenTracing là một đặc tả mã nguồn mở dành cho hoạt động theo dõi phân tán nhằm giúp hệ sinh thái hội tụ các tiêu chuẩn triển khai.  Thông số kỹ thuật xoay quanh ba khái niệm quan trọng trong việc tìm hiểu dấu vết:

*Dấu vết* Khi người dùng cuối của một ứng dụng phân tán đưa ra một yêu cầu, yêu cầu đó sẽ đi qua các dịch vụ riêng biệt xử lý yêu cầu và tham gia đáp ứng yêu cầu của khách hàng.  Dấu vết thể hiện toàn bộ giao dịch đó và là thực thể mà chúng tôi quan tâm đến việc phân tích. Một dấu vết bao gồm nhiều nhịp.

*Khoảng* Mỗi dịch vụ riêng biệt xử lý một yêu cầu đại diện cho một khoảng thời gian.  Các hoạt động xảy ra trong ranh giới khối lượng công việc tạo thành một khoảng duy nhất là một phần của dấu vết.

*Thẻ* Thẻ là siêu dữ liệu được gắn vào các khoảng để ngữ cảnh hóa chúng trong một dấu vết và cung cấp các chỉ mục có thể tìm kiếm được.

**Distributed Tracing** **|** **269**

Khi các dấu vết được hiển thị, chúng thường sẽ bao gồm từng dấu vết riêng lẻ và dễ dàng chỉ ra thành phần nào trong hệ thống đang ảnh hưởng đến hiệu suất nhiều nhất. Chúng cũng sẽ giúp theo dõi lỗi xảy ra ở đâu và chúng ảnh hưởng như thế nào đến các thành phần khác của ứng dụng.

Gần đây, dự án OpenTracing đã sáp nhập với OpenCensus để tạo thành OpenTelemetry. Tại thời điểm viết bài này, hỗ trợ OpenTelemetry vẫn đang được thử nghiệm trong Jaeger, đây là một phong vũ biểu công bằng cho việc áp dụng, nhưng thật hợp lý khi kỳ vọng OpenTelemetry sẽ trở thành tiêu chuẩn trên thực tế.

### Thành phần truy vết

Để cung cấp tính năng theo dõi phân tán dưới dạng dịch vụ nền tảng, cần có sẵn một số thành phần nền tảng.  Các mẫu mà chúng ta thảo luận ở đây có thể áp dụng cho các dự án nguồn mở như Zipkin và Jaeger, nhưng các mô hình tương tự thường sẽ áp dụng cho các dự án khác và các sản phẩm được hỗ trợ về mặt thương mại triển khai các tiêu chuẩn OpenTracing.

### Đại lý

Mỗi thành phần trong ứng dụng phân tán sẽ xuất ra một khoảng thời gian cho mỗi yêu cầu được xử lý. Tác nhân hoạt động như một máy chủ mà ứng dụng có thể gửi thông tin về nhịp. Trong nền tảng dựa trên Kubernetes, nó thường sẽ là một tác nhân nút chạy trên mỗi máy trong cụm và nhận tất cả các nhịp cho khối lượng công việc trên nút đó. Tác nhân sẽ chuyển tiếp các nhịp theo đợt tới bộ thu thập trung tâm.

### Collector

Trình thu thập xử lý các nhịp và lưu trữ chúng trong cơ sở dữ liệu phụ trợ.  Nó chịu trách nhiệm xác nhận, lập chỉ mục và thực hiện bất kỳ chuyển đổi nào trước khi duy trì các khoảng lưu trữ.

**Lưu trữ** Cơ sở dữ liệu được hỗ trợ khác nhau tùy theo từng dự án, nhưng các cơ sở dữ liệu thông thường là Cassandra và Elaticsearch.  Ngay cả khi lấy mẫu, hệ thống theo dõi phân tán vẫn thu thập lượng dữ liệu rất lớn. Cơ sở dữ liệu được sử dụng cần có khả năng xử lý và tìm kiếm nhanh chóng khối lượng dữ liệu lớn này để đưa ra những phân tích hữu ích.

**API** Như bạn có thể mong đợi, thành phần tiếp theo là API cho phép khách hàng truy cập vào dữ liệu được lưu trữ. Nó hiển thị các dấu vết và phạm vi của chúng đối với các khối lượng công việc hoặc lớp trực quan hóa khác.

### User interface

Đây là nơi cao su chạm đường cho những người thuê nền tảng của bạn.  Lớp trực quan hóa này truy vấn API và tiết lộ dữ liệu cho nhà phát triển ứng dụng. Đó là nơi các kỹ sư có thể xem dữ liệu được thu thập dưới dạng biểu đồ hữu ích để phân tích hệ thống và ứng dụng phân tán của họ.

Hình 9-8 minh họa các thành phần theo dõi này, mối quan hệ của chúng với nhau và các phương pháp triển khai phổ biến.

![Hình](/img/p293-77.jpg)

*Hình 9-8. Các thành phần của dịch vụ nền tảng truy tìm.*

**Distributed Tracing** **|** **271**

## Công cụ ứng dụng

Để các khoảng này được thu thập và tương quan với nhau thành dấu vết, ứng dụng phải được trang bị công cụ để cung cấp thông tin này. Vì lý do này, điều quan trọng là phải nhận được sự đồng ý từ các nhóm phát triển ứng dụng của bạn.  Dịch vụ nền tảng theo dõi tốt nhất trên thế giới sẽ vô dụng nếu ứng dụng không cung cấp dữ liệu thô cần thiết. Chương 14 đi sâu hơn vào chủ đề này.

## Lưới dịch vụ

Nếu sử dụng lưới dịch vụ, bạn có thể muốn dữ liệu lưới được đưa vào dấu vết của mình. Lưới dịch vụ triển khai proxy cho các yêu cầu đến và đi từ khối lượng công việc của bạn, đồng thời nhận được khoảng thời gian theo dõi trên các proxy đó sẽ giúp bạn hiểu chúng ảnh hưởng như thế nào đến hiệu suất.  Lưu ý rằng ứng dụng của bạn vẫn cần được trang bị thiết bị, ngay cả khi sử dụng lưới dịch vụ.  Các tiêu đề yêu cầu cần được truyền từ yêu cầu dịch vụ này sang yêu cầu dịch vụ tiếp theo thông qua dấu vết. Lưới dịch vụ được đề cập chi tiết trong Chương 6. **Tóm tắt** Khả năng quan sát là mối quan tâm cốt lõi trong kỹ thuật nền tảng. Công bằng mà nói thì không có nền tảng ứng dụng nào có thể được coi là sẵn sàng sản xuất nếu không giải quyết được khả năng quan sát. Về cơ bản, hãy đảm bảo bạn có thể thu thập nhật ký từ khối lượng công việc trong vùng chứa của mình một cách đáng tin cậy và chuyển tiếp chúng đến chương trình phụ trợ ghi nhật ký cùng với nhật ký kiểm tra từ máy chủ API Kubernetes.  Đồng thời xem xét các số liệu và cảnh báo yêu cầu tối thiểu. Thu thập các số liệu do mặt phẳng điều khiển Kubernetes cung cấp, hiển thị chúng trên bảng thông tin và cảnh báo về chúng.  Làm việc với nhóm phát triển ứng dụng của bạn để trang bị cho ứng dụng của họ nhằm hiển thị các số liệu nếu có và cũng thu thập các số liệu đó. Cuối cùng, nếu nhóm của bạn đã sử dụng kiến trúc vi dịch vụ, hãy làm việc với nhóm nhà phát triển ứng dụng của bạn để trang bị ứng dụng của họ nhằm theo dõi và cài đặt các thành phần nền tảng nhằm tận dụng thông tin đó. Với những hệ thống này, bạn sẽ có khả năng khắc phục sự cố và tinh chỉnh hoạt động của mình nhằm cải thiện hiệu suất và độ ổn định.

