---
title: "CHAPTER 14 Cân nhắc về đơn đăng ký"
---

# CHAPTER 14 Cân nhắc về đơn đăng ký

Kubernetes khá linh hoạt khi nói đến loại ứng dụng mà nó có thể chạy và quản lý. Ngoại trừ các giới hạn về hệ điều hành và loại bộ xử lý, Kubernetes về cơ bản có thể chạy mọi thứ.  Khối lượng lớn, vi dịch vụ phân tán, khối lượng công việc hàng loạt, bạn có thể đặt tên cho nó.  Yêu cầu duy nhất mà Kubernetes áp đặt đối với khối lượng công việc là chúng được phân phối dưới dạng hình ảnh vùng chứa.  Như đã nói, có một số bước nhất định bạn có thể thực hiện để làm cho ứng dụng của mình trở thành công dân Kubernetes tốt hơn. Trong chương này, chúng ta sẽ xoay vòng các cuộc thảo luận để tập trung vào ứng dụng thay vì nền tảng. Nếu bạn là thành viên của nhóm nền tảng, đừng bỏ qua chương này. Mặc dù bạn có thể nghĩ rằng nó chỉ áp dụng cho các nhà phát triển nhưng nó cũng áp dụng cho bạn. Với tư cách là thành viên nhóm nền tảng, rất có thể bạn sẽ xây dựng các ứng dụng để cung cấp các dịch vụ tùy chỉnh trên nền tảng của mình. Ngay cả khi bạn không làm như vậy, các cuộc thảo luận trong chương này sẽ giúp bạn gắn kết tốt hơn với các nhóm phát triển đang sử dụng nền tảng này và thậm chí đào tạo những nhóm có thể chưa quen với nền tảng dựa trên vùng chứa. Chương này đề cập đến nhiều cân nhắc khác nhau mà bạn nên thực hiện khi chạy ứng dụng trên Kubernetes. Chủ yếu:

- Triển khai các ứng dụng trên nền tảng và các cơ chế để quản lý các bản kê khai triển khai, chẳng hạn như tạo khuôn mẫu và đóng gói.
- Các phương pháp định cấu hình ứng dụng, chẳng hạn như sử dụng API Kubernetes (Config‐ Maps/Secrets) và tích hợp với các hệ thống bên ngoài để quản lý cấu hình và bí mật.
- Các tính năng của Kubernetes giúp cải thiện tính khả dụng của khối lượng công việc của bạn, chẳng hạn như móc nối vùng chứa trước, chấm dứt nhẹ nhàng và ràng buộc lập lịch.
- Thăm dò trạng thái, một tính năng của Kubernetes cho phép bạn hiển thị thông tin tình trạng ứng dụng lên nền tảng.
- Các yêu cầu và giới hạn tài nguyên rất quan trọng để đảm bảo ứng dụng của bạn chạy đúng cách trên nền tảng.
- Nhật ký, số liệu và truy tìm là cơ chế để gỡ lỗi, khắc phục sự cố và vận hành khối lượng công việc của bạn một cách hiệu quả.

## Triển khai ứng dụng cho Kubernetes

Sau khi ứng dụng của bạn được đóng gói và có sẵn trong sổ đăng ký hình ảnh vùng chứa, bạn đã sẵn sàng triển khai ứng dụng đó trên Kubernetes. Trong hầu hết các trường hợp, việc triển khai ứng dụng bao gồm việc viết các tệp kê khai YAML mô tả các tài nguyên Kubernetes cần thiết để chạy ứng dụng, chẳng hạn như Triển khai, Dịch vụ, Bản đồ cấu hình, CRD, v.v. Sau đó, bạn gửi các tệp kê khai đến máy chủ API và Kubernetes sẽ lo phần còn lại.  Sử dụng các bảng kê khai YAML thô là một cách tuyệt vời để bắt đầu, nhưng nó có thể nhanh chóng trở nên không thực tế, đặc biệt là khi triển khai ứng dụng trên các cụm hoặc môi trường khác nhau. Rất có thể bạn sẽ gặp phải những câu hỏi tương tự như sau:

- Làm cách nào để cung cấp thông tin xác thực khác nhau khi chạy trong giai đoạn thử nghiệm so với trong sản xuất?
- Làm cách nào tôi có thể sử dụng sổ đăng ký hình ảnh khác khi triển khai ở nhiều trung tâm dữ liệu khác nhau?
- Làm cách nào để đặt số lượng bản sao khác nhau trong quá trình phát triển so với sản xuất?
- Làm cách nào tôi có thể đảm bảo tất cả số cổng khớp với các tệp kê khai khác nhau?

Danh sách cứ lặp đi lặp lại. Và mặc dù bạn có thể có nhiều bộ bảng kê khai để giải quyết từng mối lo ngại này, nhưng việc hoán vị khiến việc quản lý trở nên khá khó khăn. Trong phần này, chúng tôi sẽ thảo luận về các phương pháp bạn có thể thực hiện để giải quyết vấn đề quản lý bảng kê khai. Chủ yếu, chúng tôi sẽ đề cập đến các bảng kê khai tạo khuôn mẫu và các ứng dụng đóng gói cho Kubernetes. Tuy nhiên, chúng tôi sẽ không thảo luận về các công cụ có sẵn trong cộng đồng. Thông thường, chúng tôi nhận thấy rằng các nhóm bị mắc kẹt trong tình trạng tê liệt phân tích khi xem xét các lựa chọn khác nhau. Lời khuyên của chúng tôi là hãy chọn *điều gì đó* và chuyển sang giải quyết những mối quan tâm có giá trị cao hơn.

## Tạo mẫu bản kê khai triển khai

Tạo khuôn mẫu bao gồm việc giới thiệu các phần giữ chỗ trong bảng kê khai triển khai của bạn. Thay vì mã hóa cứng các giá trị trong tệp kê khai, trình giữ chỗ cung cấp cơ chế để bạn chèn các giá trị nếu cần.  Ví dụ: tệp kê khai theo mẫu sau đây cho phép bạn đặt số lượng bản sao thành các giá trị khác nhau. Có lẽ bạn cần một bản sao đang trong quá trình phát triển nhưng năm bản sao đang được sản xuất.

```
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: nginx
  name: nginx
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - image: nginx
        name: nginx
```

## Ứng dụng đóng gói cho Kubernetes

Tạo các gói phần mềm độc lập là một cơ chế khác mà bạn có thể sử dụng để triển khai ứng dụng của mình đồng thời giải quyết vấn đề quản lý bảng kê khai. Các giải pháp đóng gói thường được xây dựng dựa trên khuôn mẫu, nhưng chúng giới thiệu chức năng bổ sung có thể hữu ích, chẳng hạn như khả năng đẩy gói tới các cơ quan đăng ký tương thích OCI, móc nối quản lý vòng đời, v.v.

Các gói là một cơ chế tuyệt vời để sử dụng phần mềm do bên thứ ba duy trì hoặc cung cấp phần mềm cho bên thứ ba. Nếu bạn đã sử dụng Helm để cài đặt phần mềm vào cụm Kubernetes thì bạn đã tận dụng được lợi ích của việc đóng gói. Nếu bạn chưa quen với Helm, đoạn mã sau sẽ cho bạn ý tưởng về những gì cần thiết để cài đặt một gói:

```
$ helm repo add hashicorp https://helm.releases.hashicorp.com
"hashicorp" has been added to your repositories
```

```
$ helm install vault hashicorp/vault
```

Như bạn có thể thấy, các gói có thể là một cách tuyệt vời để triển khai và quản lý phần mềm trên Kubernetes. Như đã nói, các gói có thể bị thiếu hụt khi đề cập đến các ứng dụng phức tạp yêu cầu quản lý vòng đời nâng cao.  Đối với các ứng dụng như vậy, chúng tôi nhận thấy toán tử là giải pháp tốt hơn. Chúng ta thảo luận rộng rãi về các toán tử trong Chương 2. Mặc dù chương này tập trung vào các dịch vụ nền tảng, nhưng các khái niệm được thảo luận vẫn áp dụng được khi xây dựng các toán tử cho các ứng dụng phức tạp.

**Deploying Applications to Kubernetes** **|** **399**

## Nhập cấu hình và bí mật

Các ứng dụng thường có cấu hình cho chúng biết cách hoạt động trong thời gian chạy. Cấu hình thường bao gồm các mức ghi nhật ký, tên máy chủ của các phần phụ thuộc (ví dụ: bản ghi DNS cho cơ sở dữ liệu), thời gian chờ, v.v. Một số cài đặt này có thể chứa thông tin nhạy cảm, chẳng hạn như mật khẩu mà chúng ta thường gọi là bí mật. Trong phần này, chúng ta sẽ thảo luận về các phương pháp khác nhau mà bạn có thể sử dụng để định cấu hình ứng dụng trên nền tảng dựa trên Kubernetes.  Đầu tiên, chúng ta sẽ xem xét ConfigMap và Secret API có sẵn trong Kubernetes cốt lõi. Sau đó, chúng ta sẽ khám phá một giải pháp thay thế cho API Kubernetes, chủ yếu tích hợp với hệ thống bên ngoài. Cuối cùng, chúng tôi sẽ cung cấp hướng dẫn về các phương pháp này dựa trên những gì chúng tôi thấy là hiệu quả nhất trong lĩnh vực này. Trước khi tìm hiểu sâu hơn, điều đáng nói là bạn nên tránh gộp cấu hình hoặc bí mật bên trong hình ảnh vùng chứa ứng dụng của mình. Sự kết hợp chặt chẽ giữa nhị phân ứng dụng và cấu hình của nó làm mất đi mục đích của cấu hình thời gian chạy.  Hơn nữa, nó đặt ra một vấn đề bảo mật trong trường hợp bí mật, vì hình ảnh có thể được truy cập bởi các tác nhân mà lẽ ra không có quyền truy cập vào bí mật. Thay vì đưa cấu hình vào hình ảnh, bạn nên tận dụng các tính năng của nền tảng để đưa cấu hình vào thời gian chạy.

### Bản đồ cấu hình và bí mật Kubernetes

Bản đồ cấu hình và Bí mật là các tài nguyên cốt lõi trong API Kubernetes cho phép bạn định cấu hình ứng dụng của mình trong thời gian chạy.  Giống như bất kỳ tài nguyên nào khác trong Kubernetes, chúng được tạo thông qua máy chủ API và thường được khai báo trong YAML, chẳng hạn như ví dụ sau:

```
apiVersion: v1
kind: ConfigMap
metadata:
  name: my-config
data:
  debug: "false"
```

Hãy thảo luận về cách bạn có thể sử dụng Bản đồ cấu hình và Bí mật trong ứng dụng của mình.

Phương pháp đầu tiên là gắn Bản đồ cấu hình và Bí mật dưới dạng tệp trong hệ thống tệp của Pod. Khi xây dựng thông số Pod của mình, bạn có thể thêm các tập tham chiếu Bản đồ cấu hình hoặc Bí mật theo tên và gắn chúng vào các vùng chứa tại các vị trí cụ thể.  Ví dụ: đoạn mã sau xác định một Pod gắn kết ConfigMap có tên `my-` `config` vào vùng chứa có tên `my-app` tại `/etc/my-app/config.json`:

```
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
  - image: my-app
    name: my-app:v0.1.0
    volumeMounts:
    - name: my-config
      mountPath: /etc/my-app/config.json
  volumes:
  - name: my-config
    configMap:
      name: my-config
```

Tận dụng mức tăng âm lượng là phương pháp được ưu tiên khi sử dụng Bản đồ cấu hình và Bí mật. Lý do là các tập tin trong Pod được cập nhật động, cho phép bạn cấu hình lại các ứng dụng mà không cần khởi động lại ứng dụng hoặc tạo lại Pod. Như đã nói, đây là thứ mà ứng dụng phải hỗ trợ. Ứng dụng phải xem các tập tin cấu hình trên đĩa và áp dụng cấu hình mới khi các tập tin thay đổi. Nhiều thư viện và framework giúp việc triển khai chức năng này trở nên dễ dàng.  Khi điều này không thể thực hiện được, bạn có thể giới thiệu một thùng chứa sidecar để theo dõi các tệp cấu hình và báo hiệu quy trình chính (ví dụ: bằng SIGHUP) khi có cấu hình mới.

Sử dụng Bản đồ cấu hình và Bí mật thông qua các biến môi trường là một phương pháp khác mà bạn có thể sử dụng.  Nếu ứng dụng của bạn yêu cầu cấu hình thông qua các biến môi trường thì đây là cách tiếp cận tự nhiên cần tuân theo. Biến môi trường cũng có thể hữu ích nếu bạn cần cung cấp cài đặt thông qua cờ dòng lệnh. Trong ví dụ sau, Pod đặt biến môi trường `DEBUG` bằng cách sử dụng Bản đồ cấu hình có tên `my-config`, có khóa tên là `debug` chứa giá trị:

```
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:v0.1.0
      env:
        - name: DEBUG
          valueFrom:
            configMapKeyRef:
              name: my-config
              key: debug
```

**Ingesting Configuration and Secrets** **|** **401**

Một trong những nhược điểm của việc sử dụng biến môi trường là những thay đổi đối với Bản đồ cấu hình hoặc Bí mật không được phản ánh trong Pod đang chạy cho đến khi nó khởi động lại. Đây có thể không phải là vấn đề đối với một số ứng dụng, nhưng bạn nên ghi nhớ điều này. Một nhược điểm khác, chủ yếu đối với Bí mật, là một số ứng dụng hoặc khung có thể lưu thông tin chi tiết về môi trường vào nhật ký trong khi khởi động hoặc khi chúng gặp sự cố. Điều này gây ra rủi ro bảo mật vì các bí mật có thể vô tình bị rò rỉ vào các tệp nhật ký. Hai phương thức sử dụng ConfigMap và Secret đầu tiên này dựa vào việc Kubernetes đưa cấu hình vào khối lượng công việc. Một tùy chọn khác là ứng dụng giao tiếp với API Kubernetes để nhận cấu hình. Thay vì sử dụng tệp cấu hình hoặc biến môi trường, ứng dụng sẽ đọc Bản đồ cấu hình và Bí mật trực tiếp từ máy chủ API Kubernetes.  Ứng dụng cũng có thể xem API để có thể hoạt động bất cứ khi nào cấu hình thay đổi.  Nhà phát triển có thể sử dụng một trong nhiều thư viện hoặc SDK Kubernetes để triển khai chức năng này hoặc tận dụng các khung ứng dụng hỗ trợ khả năng này, chẳng hạn như Spring Cloud Kubernetes.

Mặc dù việc tận dụng Kubernetes API để cấu hình ứng dụng có thể thuận tiện nhưng chúng tôi nhận thấy có những nhược điểm quan trọng mà bạn nên cân nhắc. Đầu tiên, nhu cầu kết nối với máy chủ API để lấy cấu hình sẽ tạo ra sự liên kết chặt chẽ giữa ứng dụng và nền tảng Kubernetes. Sự kết hợp này đặt ra một số câu hỏi thú vị. Điều gì xảy ra nếu máy chủ API ngừng hoạt động? Ứng dụng của bạn có gặp phải thời gian ngừng hoạt động khi nhóm nền tảng của bạn nâng cấp máy chủ API không?

Thứ hai, để ứng dụng có được cấu hình từ API, ứng dụng cần có thông tin xác thực và cần có quyền phù hợp. Những yêu cầu này làm tăng độ phức tạp trong quá trình triển khai của bạn vì giờ đây bạn phải cung cấp Tài khoản dịch vụ và xác định vai trò RBAC cho khối lượng công việc của mình.

Cuối cùng, càng có nhiều ứng dụng sử dụng phương pháp này để lấy cấu hình thì máy chủ API càng phải chịu nhiều tải quá mức.  Vì máy chủ API là một thành phần quan trọng trong mặt phẳng điều khiển của cụm nên cách tiếp cận cấu hình ứng dụng này có thể mâu thuẫn với khả năng mở rộng tổng thể của cụm.

Nhìn chung, khi nói đến việc sử dụng ConfigMaps và Secrets, chúng tôi thích sử dụng các giá trị âm lượng và biến môi trường hơn là tích hợp trực tiếp với API Kubernetes. Bằng cách này, các ứng dụng vẫn được tách rời khỏi nền tảng cơ bản.

**Chèn siêu dữ liệu khối lượng công việc** Có một số tình huống nhất định trong đó khối lượng công việc cần lấy thông tin về bản thân chúng.  Có lẽ họ cần Không gian tên mà họ đang chạy trong đó, nhãn hoặc giới hạn tài nguyên của họ. Kubernetes cung cấp API hướng xuống, cho phép bạn chèn siêu dữ liệu Pod mà không cần khối lượng công việc phải tương tác hoặc biết về Kubernetes. Tương tự như ConfigMaps và Secrets, bạn có thể cung cấp siêu dữ liệu thông qua các biến môi trường hoặc ổ đĩa gắn kết.

Ví dụ sau đây cho thấy hoạt động của API hướng xuống.  Trong trường hợp này, Pod cần biết giới hạn bộ nhớ của nó, được cung cấp dưới dạng biến môi trường có tên `MEM_LIMIT`:

```
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:0.1.0
      command: [ "my-app" ]
      env:
        - name: MEM_LIMIT
          valueFrom:
            resourceFieldRef:
              containerName: my-app
              resource: limits.memory
```

## Lấy cấu hình từ hệ thống bên ngoài

Bản đồ cấu hình và Bí mật có thể thuận tiện khi định cấu hình ứng dụng. Chúng được tích hợp vào API Kubernetes và có sẵn để bạn sử dụng. Như đã nói, cấu hình và bí mật là mối lo ngại mà các nhà phát triển ứng dụng đã phải đối mặt trước khi Kubernetes tồn tại. Mặc dù Kubernetes cung cấp các tính năng để giải quyết mối lo ngại này nhưng không có gì ngăn cản bạn sử dụng các hệ thống bên ngoài.

Một trong những ví dụ phổ biến nhất về cấu hình bên ngoài hoặc hệ thống quản lý bí mật mà chúng tôi gặp phải trong lĩnh vực này là HashiCorp Vault.  Vault cung cấp chức năng quản lý bí mật nâng cao không có trong Kubernetes Secrets. Ví dụ: Vault cung cấp bí mật động, vòng quay bí mật, mã thông báo dựa trên thời gian, v.v. Nếu ứng dụng của bạn đã tận dụng Vault, bạn có thể tiếp tục làm như vậy khi chạy ứng dụng của mình trên Kubernetes. Ngay cả khi chưa sử dụng Vault, nó vẫn đáng được đánh giá như một giải pháp thay thế mạnh mẽ hơn cho Kubernetes Secrets. Chúng tôi đã thảo luận rộng rãi về các cân nhắc về quản lý bí mật và tích hợp Vault với Kubernetes trong Chương 7. Nếu bạn muốn tìm hiểu thêm về quản lý bí mật trong Kubernetes và các chi tiết cấp thấp hơn về tích hợp Vault, chúng tôi khuyên bạn nên xem chương đó.

Khi tận dụng hệ thống bên ngoài để cấu hình hoặc bảo mật, chúng tôi nhận thấy rằng việc giảm tải tích hợp (càng nhiều càng tốt) cho nền tảng là có lợi.  Tích hợp với các hệ thống bên ngoài như Vault có thể được cung cấp dưới dạng dịch vụ nền tảng để hiển thị Bí mật dưới dạng khối lượng hoặc biến môi trường trong Pod. Dịch vụ nền tảng trừu tượng hóa hệ thống bên ngoài và cho phép ứng dụng của bạn sử dụng Bí mật mà không phải lo lắng về chi tiết triển khai tích hợp.  Nhìn chung, tận dụng

**Ingesting Configuration and Secrets** **|** **403** dịch vụ nền tảng như vậy làm giảm độ phức tạp của ứng dụng và dẫn đến tiêu chuẩn hóa trên các ứng dụng của bạn.

### Xử lý các sự kiện thay đổi lịch trình

Kubernetes là một môi trường rất năng động, nơi khối lượng công việc được di chuyển vì nhiều lý do khác nhau.  Các nút cụm có thể đến và đi;  họ có thể hết tài nguyên hoặc thậm chí thất bại. Các nhóm nền tảng có thể rút cạn, khoanh vùng hoặc loại bỏ các nút để thực hiện các hoạt động trong vòng đời của cụm (ví dụ: nâng cấp).  Đây là những ví dụ về các tình huống trong đó khối lượng công việc của bạn có thể bị hủy bỏ và lên lịch lại, cùng nhiều tình huống khác. Bất kể lý do là gì, tính chất năng động của Kubernetes có thể ảnh hưởng đến tính khả dụng và hoạt động của ứng dụng của bạn.  Mặc dù kiến trúc của ứng dụng có tác dụng cao nhất trong việc xác định tác động của nhiễu loạn, vẫn có những tính năng trong Kubernetes mà bạn có thể tận dụng để giảm thiểu tác động đó. Chúng ta sẽ khám phá những tính năng này trong phần này. Đầu tiên, chúng ta sẽ tìm hiểu các hook vòng đời của container trước khi dừng. Như được chỉ ra trong tên, những hook này cho phép bạn hành động trước khi Kubernetes dừng vùng chứa của bạn. Sau đó, chúng ta sẽ thảo luận về cách bạn có thể tắt vùng chứa một cách nhẹ nhàng, bao gồm việc xử lý các tín hiệu từ bên trong ứng dụng để phản hồi các sự kiện tắt máy. Cuối cùng, chúng ta sẽ xem xét các quy tắc chống mối quan hệ của Pod, một cơ chế mà bạn có thể sử dụng để phổ biến ứng dụng của mình trên các miền bị lỗi. Như đã đề cập trước đó, các cơ chế này có thể giúp *giảm thiểu* tác động của những xáo trộn nhưng không thể loại bỏ khả năng thất bại. Hãy ghi nhớ điều đó khi bạn đọc qua phần này.

### Móc vòng đời container trước khi dừng

Kubernetes có thể chấm dứt khối lượng công việc vì bất kỳ lý do nào. Nếu bạn cần thực hiện một hành động trước khi vùng chứa của bạn bị chấm dứt, bạn có thể tận dụng móc vòng đời vùng chứa trước khi dừng. Kubernetes cung cấp hai loại hook. Móc vòng đời `exec` chạy lệnh trong vùng chứa, trong khi móc vòng đời `HTTP` đưa ra yêu cầu HTTP đối với điểm cuối mà bạn chỉ định (thường là chính vùng chứa). Việc sử dụng hook nào tùy thuộc vào yêu cầu cụ thể của bạn và những gì bạn đang cố gắng đạt được.

Móc pre-stop trong bộ điều khiển Contour Ingress là một ví dụ tuyệt vời thể hiện sức mạnh của móc pre-stop. Để tránh loại bỏ các yêu cầu của máy khách đang hoạt động, Contour bao gồm một hook pre-stop vùng chứa để yêu cầu Kubernetes thực thi lệnh trước khi dừng vùng chứa. Đoạn mã sau từ tệp YAML triển khai đường viền hiển thị cấu hình hook pre-stop:

```
# <... snip ...>
    spec:
      containers:
      - command:
        - /bin/contour
        args:
          - envoy
          - shutdown-manager
        image: docker.io/projectcontour/contour:main
        lifecycle:
          preStop:
            exec:
              command:
                - /bin/contour
                - envoy
                - shutdown
# <... snip ...>
```

Móc dừng trước vùng chứa cho phép bạn thực hiện hành động trước khi Kubernetes dừng vùng chứa của bạn. Chúng cho phép bạn chạy các lệnh hoặc tập lệnh tồn tại trong vùng chứa nhưng không phải là một phần của quy trình đang chạy. Một điểm quan trọng cần lưu ý là các hook này chỉ được thực thi khi đối mặt với vòng đời đã được lên kế hoạch hoặc các sự kiện được lên lịch lại. Ví dụ, các hook sẽ không chạy nếu một nút bị lỗi. Hơn nữa, bất kỳ hành động nào được thực hiện như một phần của pre-stop hook đều bị chi phối bởi khoảng thời gian tắt máy nhẹ nhàng của Pod mà chúng ta sẽ thảo luận tiếp theo.

### Tắt vùng chứa một cách duyên dáng

Sau khi thực thi pre-stop hook (khi được cung cấp), Kubernetes bắt đầu quá trình tắt vùng chứa bằng cách gửi tín hiệu SIGTERM đến khối lượng công việc. Tín hiệu này cho container biết rằng nó đang bị dừng. Nó cũng bắt đầu chạy xuống đồng hồ của khoảng thời gian tắt máy chấm dứt, theo mặc định là 30 giây.  Bạn có thể điều chỉnh khoảng thời gian này bằng cách sử dụng trường `terminationGracePeriodSeconds` của thông số Pod. Trong thời gian chấm dứt ân hạn, ứng dụng có thể hoàn thành mọi hành động cần thiết trước khi tắt.  Tùy thuộc vào ứng dụng, những hành động này có thể là lưu giữ dữ liệu, đóng các kết nối đang mở, xóa tệp vào đĩa, v.v. Sau khi hoàn tất, ứng dụng sẽ thoát với mã thoát thành công. Việc chấm dứt duyên dáng được minh họa trong Hình 14-1, trong đó chúng ta có thể thấy kubelet gửi tín hiệu SIGTERM và chờ (các) vùng chứa kết thúc trong thời gian gia hạn.

Nếu ứng dụng tắt trong thời gian chấm dứt, Kubernetes sẽ hoàn tất quá trình tắt và tiếp tục.  Nếu không, nó sẽ dừng quá trình một cách mạnh mẽ bằng cách gửi tín hiệu SIGKILL.  Hình 14-1 cũng cho thấy sự kết thúc mạnh mẽ này ở phía dưới bên phải của sơ đồ.

**Handling Rescheduling Events** **|** **405**

![Hình](/img/p428-107.jpg)

*Hình 14-1. Chấm dứt ứng dụng trong Kubernetes. Trước tiên, kubelet sẽ gửi tín hiệu* *SIGTERM đến khối lượng công việc và đợi đến khoảng thời gian kết thúc duyên* *dáng đã được định cấu hình. Nếu quy trình vẫn chạy sau khi hết thời gian, kubelet sẽ* *gửi SIGKILL để kết thúc quy trình.*

Để ứng dụng của bạn kết thúc một cách nhẹ nhàng, nó phải xử lý tín hiệu SIGTERM. Mỗi ngôn ngữ lập trình hoặc khung có cách định cấu hình bộ xử lý tín hiệu riêng. Một số khung ứng dụng thậm chí có thể giải quyết vấn đề đó cho bạn.  Đoạn mã sau hiển thị một ứng dụng Go định cấu hình trình xử lý tín hiệu SIGTERM, dừng máy chủ HTTP của ứng dụng khi nhận được tín hiệu:

```
func main() {
       // App initialization code here...
       httpServer := app.NewHTTPServer()
```

```
// Make a channel to listen for an interrupt or terminate signal
// from the OS.
```

```
// Use a buffered channel because the signal package requires it.
shutdown := make(chan os.Signal, 1)
signal.Notify(shutdown, os.Interrupt, syscall.SIGTERM)
```

```
// Start the application and listen for errors
errors := make(chan error, 1)
go httpServer.ListenAndServe(errors)
```

```
// Block main and waiting for shutdown.
select {
case err := <-errors:
       log.Fatalf("http server error: %v", err)
```

```
       case <-shutdown:
        log.Printf("shutting down http server")
             httpServer.Shutdown()
       }
}
```

Khi chạy ứng dụng của bạn trên Kubernetes, chúng tôi khuyên bạn nên định cấu hình trình xử lý tín hiệu cho tín hiệu SIGTERM. Ngay cả khi không thực hiện hành động tắt máy nào, việc xử lý tín hiệu sẽ giúp khối lượng công việc của bạn trở thành công cụ Kubernetes tốt hơn vì nó giúp giảm thời gian dừng ứng dụng và do đó giải phóng tài nguyên cho các khối lượng công việc khác.

### Đáp ứng các yêu cầu về tính khả dụng

Móc chặn trước vùng chứa và chấm dứt duyên dáng có liên quan đến một phiên bản hoặc bản sao duy nhất của ứng dụng của bạn.  Nếu ứng dụng của bạn có khả năng mở rộng theo chiều ngang, rất có thể bạn sẽ có nhiều bản sao chạy trong cụm để đáp ứng các yêu cầu về tính khả dụng.  Việc chạy nhiều phiên bản của khối lượng công việc của bạn có thể giúp tăng khả năng chịu lỗi.  Ví dụ: nếu một nút cụm bị lỗi và mang theo một trong các phiên bản ứng dụng, thì các bản sao khác có thể tiếp tục công việc. Như đã nói, việc có nhiều bản sao sẽ không giúp ích gì nếu chúng đang chạy trong cùng một miền bị lỗi. Một cách để đảm bảo Pod của bạn được trải rộng trên các miền bị lỗi là sử dụng quy tắc chống lại mối quan hệ của Pod. Với các quy tắc chống mối quan hệ của Pod, bạn nói với bộ lập lịch Kubernetes rằng bạn muốn lên lịch cho các Pod của mình theo các ràng buộc mà bạn xác định trong định nghĩa Pod. Cụ thể hơn, bạn yêu cầu người lập lịch tránh đặt Pod của bạn trên các nút đang chạy bản sao khối lượng công việc của bạn. Hãy xem xét một máy chủ web có ba bản sao. Để đảm bảo ba bản sao không được đặt trong cùng một miền bị lỗi, bạn có thể sử dụng tính năng chống mối quan hệ của Pod như trong đoạn mã sau. Trong trường hợp này, quy tắc chống mối quan hệ sẽ cho bộ lập lịch biết rằng nó nên đặt các Pod trên các vùng, như được xác định bởi nhãn `zone` trên các nút cụm:

```
# ... <snip> ...
      affinity:
        PodAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - labelSelector:
                matchExpressions:
                  - key: "app"
```

**Handling Rescheduling Events** **|** **407**

```
                    operator: In
                    values:
                    - my-web-server
              topologyKey: "zone"
# ... <snip> ...
```

Ngoài tính năng chống mối quan hệ của Pod, Kubernetes còn cung cấp Ràng buộc lan truyền cấu trúc liên kết Pod, đây là một cải tiến đối với các quy tắc chống mối quan hệ của Pod khi nói đến việc truyền bá Pod trên các miền bị lỗi.  Vấn đề với các quy tắc chống ái lực là không có cách nào để đảm bảo các Pod được trải đều  trên các miền.  Bạn có thể “thích” lập lịch cho chúng dựa trên khóa cấu trúc liên kết hoặc bạn có thể đảm bảo một bản sao duy nhất cho mỗi miền bị lỗi.

Ràng buộc phân bố cấu trúc liên kết nhóm cung cấp một cách để bạn yêu cầu người lập lịch phân bổ khối lượng công việc của bạn.  Tương tự như các quy tắc chống mối quan hệ của Pod, chúng chỉ được đánh giá dựa trên các Pod mới cần lên lịch và do đó chúng không được thực thi có hiệu lực trở về trước. Đoạn mã sau đây hiển thị một ví dụ về Ràng buộc trải rộng cấu trúc liên kết nhóm dẫn đến các nhóm trải rộng trên các vùng (dựa trên nhãn `zone` của các nút). Nếu không thể thỏa mãn ràng buộc, Pod sẽ không được lên lịch.

```
# ... <snip> ...
spec:
  topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        foo: bar
# ... <snip> ...
```

Khi chạy nhiều phiên bản của một ứng dụng, bạn nên tận dụng các tính năng bố trí Pod này để cải thiện khả năng chịu lỗi cơ sở hạ tầng của ứng dụng. Nếu không, bạn có nguy cơ Kubernetes lập kế hoạch cho khối lượng công việc của mình theo cách không đạt được khả năng chịu lỗi mà bạn đang tìm kiếm.

## State Probes

Kubernetes sử dụng nhiều tín hiệu để xác định trạng thái và tình trạng của các ứng dụng đang chạy trên nền tảng. Khi nói đến sức khỏe, Kubernetes coi khối lượng công việc như những chiếc hộp mờ đục.  Nó biết liệu quá trình có được thực hiện hay không.  Mặc dù thông tin này hữu ích nhưng nó thường không đủ để chạy và quản lý ứng dụng một cách hiệu quả. Đây là nơi cần đến các đầu dò. Các đầu dò cung cấp cho Kubernetes khả năng hiển thị rõ ràng hơn về tình trạng của ứng dụng.

Kubernetes cung cấp ba loại thăm dò: thăm dò hoạt động, sẵn sàng và khởi động. Trước khi thảo luận chi tiết về từng loại, chúng ta hãy xem xét các cơ chế thăm dò khác nhau phổ biến cho tất cả các loại thăm dò:

*Exec* Kubelet thực thi một lệnh bên trong container. Việc thăm dò được coi là thành công nếu lệnh trả về mã thoát bằng 0. Nếu không, kubelet coi container không tốt.

*HTTP* Kubelet gửi yêu cầu HTTP đến điểm cuối trong Pod.  Miễn là mã phản hồi HTTP lớn hơn hoặc bằng 200 và nhỏ hơn 400 thì việc thăm dò được coi là thành công.

*TCP* Kubelet thiết lập kết nối TCP với container trên một cổng có thể định cấu hình. Vùng chứa được coi là khỏe mạnh nếu kết nối được thiết lập thành công.

Ngoài việc chia sẻ cơ chế thăm dò, tất cả các đầu dò đều có một bộ tham số chung mà bạn có thể sử dụng để điều chỉnh đầu dò theo khối lượng công việc của mình.  Các tham số này bao gồm ngưỡng thành công và thất bại, khoảng thời gian chờ và các tham số khác. Tài liệu Kubernetes mô tả chi tiết từng cài đặt, vì vậy chúng tôi sẽ không đi sâu vào chúng ở đây.

### Thăm dò sự sống

Các thăm dò sự sống giúp Kubernetes hiểu được tình trạng của các Pod trên cụm. Ở cấp độ nút, kubelet liên tục thăm dò các Pod có cấu hình thăm dò hoạt động.  Khi đầu dò hoạt động vượt quá ngưỡng lỗi, kubelet coi Pod không khỏe mạnh và khởi động lại nó.  Hình 14-2 hiển thị sơ đồ mô tả thăm dò mức độ hoạt động của HTTP. Kubelet thăm dò vùng chứa cứ sau 10 giây.  Nếu kubelet nhận thấy 10 đầu dò cuối cùng không thành công, nó sẽ khởi động lại vùng chứa.

![Hình](/img/p431-108.jpg)

*Hình 14-2. Lưu đồ hiển thị thăm dò hoạt động dựa trên HTTP trong khoảng thời* *gian 10 giây. Nếu đầu dò bị lỗi 10 lần liên tiếp, Pod được coi là không hoạt động* *và kubelet sẽ khởi động lại nó.*

**State Probes** **|** **409**

Do lỗi thăm dò mức hoạt động dẫn đến việc khởi động lại vùng chứa, nên chúng tôi thường đề xuất rằng việc triển khai thăm dò mức hoạt động không nên kiểm tra các phần phụ thuộc bên ngoài của khối lượng công việc. Bằng cách duy trì hoạt động thăm dò cục bộ đối với khối lượng công việc của bạn và không kiểm tra các phần phụ thuộc bên ngoài, bạn sẽ ngăn chặn được các lỗi xếp tầng có thể xảy ra. Ví dụ: một dịch vụ tương tác với cơ sở dữ liệu không nên thực hiện kiểm tra "tính khả dụng của cơ sở dữ liệu" như một phần của thăm dò mức độ hoạt động của nó, vì việc khởi động lại khối lượng công việc rất có thể sẽ không khắc phục được sự cố. Nếu ứng dụng phát hiện sự cố với cơ sở dữ liệu, ứng dụng có thể chuyển sang chế độ chỉ đọc hoặc tắt nhẹ chức năng phụ thuộc vào cơ sở dữ liệu.  Một tùy chọn khác là ứng dụng sẽ không thực hiện được việc thăm dò mức độ sẵn sàng mà chúng ta sẽ thảo luận tiếp theo.

**Thăm dò mức độ sẵn sàng** Thăm dò mức độ sẵn sàng có lẽ là loại thăm dò phổ biến nhất và quan trọng nhất trong Kubernetes, đặc biệt đối với các dịch vụ xử lý yêu cầu.  Kubernetes sử dụng các thăm dò mức độ sẵn sàng để kiểm soát xem có định tuyến lưu lượng Dịch vụ đến Pod hay không.  Do đó, các thăm dò mức độ sẵn sàng cung cấp một cơ chế để ứng dụng thông báo cho nền tảng biết rằng chúng đã sẵn sàng chấp nhận yêu cầu.

Giống như các đầu dò hoạt động, kubelet chịu trách nhiệm thăm dò ứng dụng và cập nhật trạng thái của Pod theo kết quả thăm dò.  Khi thăm dò không thành công, nền tảng sẽ loại bỏ Pod bị lỗi khỏi danh sách các điểm cuối có sẵn, chuyển hướng lưu lượng truy cập sang các bản sao khác đã sẵn sàng một cách hiệu quả.  Hình 14-3 hiển thị sơ đồ giải thích thăm dò mức độ sẵn sàng dựa trên HTTP. Đầu dò có độ trễ ban đầu là 5 giây và thời gian thăm dò là 10 giây.  Khi khởi động, ứng dụng chỉ bắt đầu nhận lưu lượng truy cập khi quá trình thăm dò mức độ sẵn sàng thành công. Sau đó, nền tảng sẽ ngừng gửi lưu lượng truy cập đến Pod nếu đầu dò bị lỗi hai lần liên tiếp.

Khi triển khai khối lượng công việc loại dịch vụ, hãy đảm bảo rằng bạn đặt cấu hình thăm dò mức độ sẵn sàng để tránh gửi yêu cầu đến các bản sao không thể xử lý chúng.  Việc thăm dò mức độ sẵn sàng không chỉ quan trọng khi Pod khởi động mà còn quan trọng trong suốt thời gian tồn tại của Pod để ngăn chặn việc định tuyến máy khách đến các bản sao chưa sẵn sàng.

![Hình](/img/p433-109.jpg)

*Hình 14-3. Lưu đồ hiển thị thăm dò mức độ sẵn sàng dựa trên HTTP trong khoảng* *thời gian 10 giây. Nếu đầu dò không thành công hai lần liên tiếp, Pod được coi là* *chưa sẵn sàng và bị đưa ra khỏi tập hợp các điểm cuối sẵn sàng.*

### Thăm dò khởi động

Các thăm dò về mức độ hoạt động và mức độ sẵn sàng đã có sẵn kể từ phiên bản đầu tiên của Kubernetes.  Khi hệ thống trở nên phổ biến, cộng đồng đã xác định nhu cầu triển khai một cuộc thăm dò bổ sung, cuộc thăm dò khởi động. Thăm dò khởi động cung cấp thêm thời gian để khởi chạy các ứng dụng khởi động chậm.  Tương tự như thăm dò hoạt động, thăm dò khởi động không thành công dẫn đến vùng chứa được khởi động lại.  Tuy nhiên, không giống như các thăm dò mức độ hoạt động, các thăm dò khởi động chỉ được thực thi cho đến khi chúng thành công, tại thời điểm đó các thăm dò mức độ hoạt động và mức độ sẵn sàng sẽ tiếp quản. Nếu bạn đang thắc mắc tại sao việc thăm dò độ sống là không đủ, hãy xem xét một ứng dụng mất trung bình 300 giây để khởi tạo. Bạn thực sự có thể sử dụng đầu dò độ sống đợi 300 giây trước khi dừng vùng chứa.  Trong quá trình khởi động, thăm dò hoạt động này sẽ hoạt động.  Nhưng sau này khi ứng dụng đang chạy thì sao?  Nếu ứng dụng rơi vào trạng thái không tốt, nền tảng sẽ đợi 300 giây trước khi khởi động lại! Đây là vấn đề mà thăm dò khởi động giải quyết được. Nó xử lý khối lượng công việc trong quá trình khởi động nhưng sau đó lại bị loại bỏ. Hình 14-4 cho thấy một sơ đồ hướng dẫn quá trình thăm dò khởi động giống như biểu đồ chúng ta vừa thảo luận. Nó có ngưỡng thất bại là 30 lần và thời gian thăm dò là 10 giây.

**State Probes** **|** **411**

![Hình](/img/p434-110.jpg)

*Hình 14-4. Lưu đồ hiển thị thăm dò khởi động dựa trên HTTP trong khoảng thời gian* *10 giây. Nếu thăm dò trả về phản hồi thành công, thăm dò khởi động sẽ bị vô hiệu* *hóa và thăm dò mức độ hoạt động/sẵn sàng được bật. Ngược lại, nếu đầu dò bị lỗi 30* *lần liên tiếp, kubelet sẽ khởi động lại Pod.*

Mặc dù các thăm dò khởi động có thể hữu ích cho một số ứng dụng nhất định nhưng chúng tôi thường khuyên bạn nên tránh chúng trừ khi thực sự cần thiết. Chúng tôi nhận thấy các thăm dò về mức độ sống động và mức độ sẵn sàng luôn phù hợp.

## Thực hiện thăm dò

Bây giờ chúng ta đã đề cập đến các loại thăm dò khác nhau, hãy đi sâu vào cách bạn nên tiếp cận chúng trong ứng dụng của mình, cụ thể là các thăm dò hoạt động và mức độ sẵn sàng.  Chúng tôi biết rằng các cuộc thăm dò mức độ hoạt động không thành công sẽ khiến nền tảng khởi động lại Pod, trong khi các cuộc thăm dò mức độ sẵn sàng không thành công sẽ ngăn cản việc định tuyến lưu lượng truy cập đến Pod. Với những kết quả khác nhau này, chúng tôi nhận thấy rằng hầu hết các ứng dụng tận dụng cả thăm dò mức độ hoạt động và mức độ sẵn sàng đều phải định cấu hình các lệnh hoặc điểm cuối thăm dò khác nhau.

Lý tưởng nhất là thăm dò mức độ hoạt động chỉ thất bại khi có sự cố cần phải khởi động lại, chẳng hạn như bế tắc hoặc một số tình trạng khác khiến ứng dụng vĩnh viễn không thể tiến triển. Các ứng dụng hiển thị máy chủ HTTP thường triển khai điểm cuối hoạt động trả về vô điều kiện mã trạng thái 200.  Miễn là máy chủ HTTP hoạt động tốt và ứng dụng có thể phản hồi thì không cần phải khởi động lại.

Ngược lại với điểm cuối hoạt động, điểm cuối sẵn sàng có thể kiểm tra các điều kiện khác nhau trong ứng dụng.  Ví dụ: nếu ứng dụng làm ấm bộ đệm trong khi khởi động, điểm cuối sẵn sàng có thể trả về sai trừ khi bộ nhớ đệm ở trạng thái ấm. Một ví dụ khác là tình trạng quá tải dịch vụ, một tình trạng mà ứng dụng có thể không thực hiện được việc thăm dò mức độ sẵn sàng như một cơ chế để giảm tải.  Như bạn có thể tưởng tượng, các điều kiện được kiểm tra sẽ khác nhau tùy theo từng ứng dụng. Tuy nhiên, nói chung, chúng là những điều kiện tạm thời sẽ giải quyết theo thời gian.

Tóm lại, chúng tôi thường khuyên bạn nên sử dụng các thăm dò mức độ sẵn sàng cho khối lượng công việc xử lý các yêu cầu, vì các thăm dò mức độ sẵn sàng là vô nghĩa trong các loại ứng dụng khác, chẳng hạn như bộ điều khiển, công việc, v.v. Khi nói đến thăm dò mức độ hoạt động, chúng tôi khuyên bạn chỉ nên xem xét chúng khi khởi động lại ứng dụng sẽ giúp khắc phục sự cố. Cuối cùng, chúng tôi có xu hướng tránh các cuộc thăm dò khởi động trừ khi thực sự cần thiết.

## Yêu cầu và giới hạn tài nguyên nhóm

Một trong những chức năng chính của Kubernetes là lên lịch ứng dụng trên các nút cụm. Quá trình lập kế hoạch bao gồm việc tìm kiếm các nút ứng viên có đủ tài nguyên để lưu trữ khối lượng công việc. Để sắp xếp khối lượng công việc một cách hiệu quả, trước tiên bộ lập lịch Kubernetes cần biết nhu cầu tài nguyên của ứng dụng của bạn. Thông thường, các tài nguyên này bao gồm CPU và bộ nhớ, nhưng cũng có thể bao gồm các loại tài nguyên khác như bộ nhớ tạm thời và thậm chí cả tài nguyên tùy chỉnh hoặc mở rộng. Ngoài việc lên lịch cho các ứng dụng của bạn, Kubernetes cũng cần thông tin tài nguyên để đảm bảo các tài nguyên đó trong thời gian chạy.  Suy cho cùng, nền tảng này có nguồn tài nguyên hạn chế được chia sẻ giữa các ứng dụng. Việc cung cấp các yêu cầu về tài nguyên là rất quan trọng đối với khả năng *sử dụng* các tài nguyên đó của ứng dụng của bạn. Trong phần này, chúng ta sẽ thảo luận về các yêu cầu tài nguyên và giới hạn tài nguyên cũng như cách chúng có thể tác động đến ứng dụng của bạn.  Chúng tôi sẽ không đi sâu vào chi tiết về cách nền tảng thực hiện các yêu cầu và giới hạn tài nguyên như chúng tôi đã thảo luận trong Chương 12.

### Yêu cầu tài nguyên

Yêu cầu tài nguyên chỉ định lượng tài nguyên tối thiểu mà ứng dụng của bạn cần để chạy. Trong hầu hết các trường hợp, bạn nên chỉ định các yêu cầu tài nguyên khi triển khai ứng dụng lên Kubernetes.  Bằng cách đó, bạn đảm bảo khối lượng công việc của mình sẽ có quyền truy cập vào các tài nguyên được yêu cầu trong thời gian chạy. Nếu không chỉ định các yêu cầu tài nguyên, bạn có thể thấy hiệu suất của ứng dụng giảm đáng kể khi tài nguyên trên nút bị tranh chấp. Bạn thậm chí có nguy cơ bị chấm dứt ứng dụng nếu nút cần lấy lại bộ nhớ cho các khối lượng công việc khác. Hình 14-5 cho thấy việc chấm dứt một ứng dụng vì một khối lượng công việc khác có yêu cầu bộ nhớ bắt đầu tiêu thụ thêm bộ nhớ.

**Pod Resource Requests and Limits** **|** **413**

![Hình](/img/p436-111.jpg)

*Hình 14-5. Pod 1 và Pod 2 chia sẻ bộ nhớ của nút. Mỗi Pod ban đầu tiêu thụ 200* *MiB trên tổng số 500 MiB. Pod 2 bị chấm dứt khi Pod 1 cần tiêu thụ thêm bộ nhớ,* *vì Pod 2 không có yêu cầu bộ nhớ trong thông số kỹ thuật của nó. Pod 2 rơi vào* *vòng lặp sự cố vì không thể phân bổ đủ bộ nhớ để khởi động.*

Một trong những thách thức chính với các yêu cầu tài nguyên là tìm đúng số để sử dụng. Nếu bạn đang triển khai một ứng dụng hiện có, bạn có thể đã có dữ liệu có thể phân tích để xác định các yêu cầu tài nguyên của ứng dụng, chẳng hạn như mức sử dụng thực tế của ứng dụng theo thời gian hoặc có lẽ là kích thước của máy ảo lưu trữ ứng dụng đó.  Khi không có dữ liệu lịch sử, bạn sẽ phải sử dụng phương pháp phỏng đoán có cơ sở và thu thập dữ liệu theo thời gian. Một tùy chọn khác là sử dụng Vertical Pod Autoscaler (VPA), có thể đề xuất các giá trị cho các yêu cầu CPU và bộ nhớ, thậm chí điều chỉnh các giá trị đó theo thời gian.  Để biết thêm thông tin về VPA, xem Chương 13.

### Giới hạn tài nguyên

Giới hạn tài nguyên cho phép bạn chỉ định lượng tài nguyên tối đa mà khối lượng công việc của bạn có thể tiêu thụ. Bạn có thể thắc mắc tại sao bạn lại áp đặt một giới hạn nhân tạo. Rốt cuộc, càng có nhiều tài nguyên thì càng tốt. Mặc dù điều này đúng với một số khối lượng công việc, nhưng việc có quyền truy cập không giới hạn vào tài nguyên có thể dẫn đến hiệu suất không thể đoán trước, vì Pod sẽ có quyền truy cập vào các tài nguyên bổ sung khi có sẵn nhưng sẽ không có quyền truy cập khi các Pod khác cần tài nguyên trên nút.  Nó thậm chí còn tồi tệ hơn với trí nhớ.  Vì bộ nhớ là tài nguyên không thể nén được nên nền tảng không có lựa chọn nào khác ngoài việc tiêu diệt Pod khi nó cần lấy lại bộ nhớ đã được sử dụng một cách có cơ hội. Một điều quan trọng cần cân nhắc khi đặt giới hạn tài nguyên là liệu bạn có cần áp dụng các giới hạn đó cho chính khối lượng công việc hay không.  Các ứng dụng Java là một ví dụ điển hình. Nếu ứng dụng sử dụng phiên bản Java cũ hơn (phiên bản JDK 8u131 hoặc cũ hơn), bạn cần chuyển giới hạn bộ nhớ xuống Máy ảo Java (JVM). Mặt khác, JVM vẫn không biết về giới hạn và cố gắng tiêu thụ nhiều bộ nhớ hơn mức cho phép. Trong trường hợp Java, bạn có thể định cấu hình cài đặt bộ nhớ của JVM bằng biến môi trường `JAVA_OPTIONS`.  Một tùy chọn khác, mặc dù không phải lúc nào cũng khả thi, là cập nhật phiên bản của JVM, vì các phiên bản gần đây hơn đã có khả năng phát hiện giới hạn bộ nhớ trong các vùng chứa.  Nếu bạn là triển khai một ứng dụng tận dụng thời gian chạy, hãy cân nhắc xem bạn có cần phổ biến các giới hạn tài nguyên để ứng dụng hiểu chúng hay không.

Các giới hạn cũng rất quan trọng nếu bạn đang cố chạy các bài kiểm tra hiệu suất hoặc điểm chuẩn đối với khối lượng công việc của mình. Như bạn có thể tưởng tượng, rất có thể mỗi lần chạy thử nghiệm sẽ thực thi đối với các Pod được lên lịch trên các nút khác nhau vào các thời điểm khác nhau. Nếu giới hạn tài nguyên không được thực thi đối với khối lượng công việc, thì kết quả kiểm tra có thể rất khác nhau vì khối lượng công việc đang được kiểm tra có thể vượt quá yêu cầu tài nguyên của nó khi các nút có tài nguyên nhàn rỗi.

Thông thường, bạn nên đặt giới hạn tài nguyên bằng với yêu cầu tài nguyên của mình, điều này đảm bảo ứng dụng của bạn sẽ luôn có cùng lượng tài nguyên, bất kể điều gì xảy ra với các Pod khác chạy bên cạnh nó.

## Nhật ký ứng dụng

Nhật ký ứng dụng rất quan trọng để khắc phục sự cố và gỡ lỗi ứng dụng cả trong quá trình phát triển và sản xuất.  Các ứng dụng chạy trên Kubernetes nên đăng nhập vào các luồng lỗi tiêu chuẩn và đầu ra tiêu chuẩn (STDOUT/ STDERR) càng nhiều càng tốt.  Điều này không chỉ loại bỏ sự phức tạp trong ứng dụng mà còn là giải pháp ít phức tạp nhất theo quan điểm của nền tảng khi vận chuyển nhật ký đến vị trí trung tâm. Chúng tôi đã đề cập đến mối quan tâm này trong Chương 9, nơi chúng tôi cũng thảo luận về các chiến lược, hệ thống và công cụ xử lý nhật ký khác nhau. Trong phần này, chúng ta sẽ đề cập đến một số điều cần cân nhắc khi nghĩ về nhật ký ứng dụng. Điều đầu tiên chúng ta sẽ nói đến là những gì bạn nên đăng nhập ngay từ đầu. Sau đó, chúng ta sẽ thảo luận về nhật ký không có cấu trúc và nhật ký có cấu trúc. Cuối cùng, chúng ta sẽ đề cập đến việc cải thiện tính hữu ích của nhật ký bằng cách đưa thông tin theo ngữ cảnh vào thông điệp tường trình.

### Ghi nhật ký gì

Một trong những điều đầu tiên cần tìm hiểu khi nói đến nhật ký ứng dụng là  *nội* *dung gì* cần đưa vào nhật ký. Mặc dù các nhóm phát triển thường có triết lý riêng của họ nhưng chúng tôi nhận thấy rằng họ có xu hướng lạm dụng nhật ký. Nếu đăng nhập quá nhiều, bạn có nguy cơ bị nhiễu quá nhiều và bỏ lỡ những thông tin quan trọng. Mặt khác, nếu bạn đăng nhập quá ít, việc khắc phục sự cố ứng dụng của bạn một cách hiệu quả có thể trở nên khó khăn. Giống như hầu hết mọi thứ, cần có sự cân bằng ở đây. Trong khi làm việc với các nhóm ứng dụng, chúng tôi nhận thấy rằng một nguyên tắc nhỏ giúp xác định xem có nên ghi nhật ký nội dung nào đó hay không là đặt câu hỏi: Thông báo nhật ký này có thể thực hiện được không? Nếu câu trả lời là có thì đây là một dấu hiệu tốt cho thấy đáng để ghi lại thông báo đó. Nếu không, đó là dấu hiệu cho thấy thông điệp tường trình có thể không hữu ích.

**Application Logs** **|** **415**

**Nhật ký không có cấu trúc so với nhật ký có cấu trúc** Nhật ký ứng dụng có thể được phân loại thành không có cấu trúc hoặc có cấu trúc. Nhật ký không có cấu trúc, như tên cho thấy, là các chuỗi văn bản thiếu định dạng cụ thể. Chúng được cho là phổ biến nhất vì các nhóm không cần phải lập kế hoạch trước. Mặc dù nhóm có thể có các nguyên tắc chung nhưng các nhà phát triển có thể ghi nhật ký thông báo ở bất kỳ định dạng nào họ thích.

Mặt khác, nhật ký có cấu trúc có các trường được xác định trước phải được cung cấp khi ghi nhật ký sự kiện.  Chúng thường được định dạng dưới dạng dòng JSON hoặc dòng khóa-giá trị (ví dụ: `time="2015-08-09T03:41:12-03:21" msg="hello world!" thread="13"` `batchId="5"`).  Lợi ích chính của nhật ký có cấu trúc là chúng được viết ở định dạng mà máy có thể đọc được, giúp truy vấn và phân tích dễ dàng hơn. Như đã nói, nhật ký có cấu trúc có xu hướng khó đọc hơn đối với con người, vì vậy, bạn phải cân nhắc cẩn thận sự đánh đổi này khi triển khai đăng nhập vào ứng dụng của mình.

### Thông tin theo ngữ cảnh trong nhật ký

Mục đích chính của nhật ký là cung cấp cái nhìn sâu sắc về những gì đã xảy ra trong ứng dụng của bạn tại một thời điểm nhất định. Có lẽ bạn đang khắc phục sự cố sản xuất trong một ứng dụng trực tiếp hoặc có thể bạn đang thực hiện phân tích nguyên nhân cốt lõi để hiểu lý do tại sao điều gì đó lại xảy ra.  Để có thể hoàn thành những nhiệm vụ như vậy, bạn thường cần thông tin theo ngữ cảnh trong thông điệp tường trình, bên cạnh những gì đã xảy ra. Hãy xem xét một ứng dụng thanh toán làm ví dụ.  Khi quy trình phân phối yêu cầu ứng dụng gặp lỗi, ngoài việc ghi lại lỗi đó, hãy thử thêm cả bối cảnh xung quanh lỗi đó.  Ví dụ: nếu xảy ra lỗi do không tìm thấy người nhận thanh toán, hãy bao gồm tên hoặc ID người nhận thanh toán, ID người dùng đang cố thực hiện thanh toán, số tiền thanh toán, v.v. Thông tin theo ngữ cảnh như vậy sẽ cải thiện trải nghiệm của bạn khi khắc phục sự cố và sẽ giúp bạn ngăn chặn những sự cố như vậy trong tương lai.  Tuy nhiên, tránh đưa thông tin nhạy cảm vào nhật ký của bạn. Bạn không muốn rò rỉ mật khẩu hoặc thông tin thẻ tín dụng của người dùng.

## Hiển thị số liệu

Ngoài nhật ký, số liệu còn cung cấp thông tin chi tiết quan trọng về cách ứng dụng của bạn hoạt động.  Sau khi có số liệu ứng dụng, bạn có thể định cấu hình cảnh báo để cho bạn biết khi nào ứng dụng của bạn cần được chú ý.  Hơn nữa, bằng cách tổng hợp các số liệu theo thời gian, bạn có thể khám phá các xu hướng, cải tiến và hồi quy khi tung ra các phiên bản mới của phần mềm.  Phần này thảo luận về công cụ đo lường ứng dụng và một số số liệu bạn có thể nắm bắt, bao gồm ĐỎ (Tỷ lệ, Lỗi, Thời lượng), SỬ DỤNG (Mức sử dụng, Độ bão hòa, Lỗi) và các số liệu dành riêng cho ứng dụng.  Nếu bạn quan tâm đến các thành phần nền tảng cho phép giám sát và thảo luận thêm về các số liệu, hãy xem Chương 9.

## Ứng dụng đo lường

Trong hầu hết các trường hợp, nền tảng có thể đo lường và hiển thị các số liệu về hành vi hiển thị bên ngoài của ứng dụng của bạn.  Các số liệu như mức sử dụng CPU, mức sử dụng bộ nhớ, IOPS của ổ đĩa và các số liệu khác đều có sẵn từ nút đang chạy ứng dụng của bạn. Mặc dù các số liệu này hữu ích nhưng việc trang bị cho ứng dụng của bạn để hiển thị các số liệu chính từ bên trong là điều đáng giá.

Prometheus là một trong những hệ thống giám sát phổ biến nhất dành cho các nền tảng dựa trên Kubernetes mà chúng tôi sử dụng tại hiện trường. Chúng tôi đã đề cập rộng rãi về Prometheus và các thành phần của nó trong Chương 9. Trong phần này, chúng tôi sẽ tập trung thảo luận về các ứng dụng đo lường cho Prometheus.

Prometheus lấy số liệu từ ứng dụng của bạn bằng cách sử dụng yêu cầu HTTP trên điểm cuối có thể định cấu hình (thường là `/metrics`). Điều này có nghĩa là ứng dụng của bạn phải hiển thị điểm cuối này để Prometheus có thể cạo.  Quan trọng hơn, phản hồi của điểm cuối phải chứa các số liệu được định dạng Prometheus. Tùy thuộc vào loại phần mềm bạn muốn theo dõi, có hai cách tiếp cận bạn có thể thực hiện để hiển thị số liệu: *Thiết bị đo đạc gốc* Tùy chọn này liên quan đến việc trang bị ứng dụng của bạn bằng thư viện máy khách Prometheus để các số liệu được hiển thị từ trong quy trình ứng dụng. Đây là một cách tiếp cận tuyệt vời khi bạn có quyền kiểm soát mã nguồn của ứng dụng.

*Nhà xuất khẩu ngoài quy trình* Đây là một quy trình bổ sung chạy bên cạnh khối lượng công việc của bạn nhằm biến đổi các số liệu có sẵn và hiển thị chúng ở định dạng tương thích với Prometheus.  Cách tiếp cận này phù hợp nhất với phần mềm sẵn có mà bạn không thể thiết lập trực tiếp và thường được triển khai bằng cách sử dụng mẫu thùng chứa sidecar. Các ví dụ bao gồm Trình xuất NGINX Prometheus và Trình xuất máy chủ MySQL. Thư viện công cụ Prometheus hỗ trợ bốn loại số liệu: Bộ đếm, Đồng hồ đo, Biểu đồ và Tóm tắt.  Bộ đếm là số liệu chỉ có thể tăng lên, trong khi Đồng hồ đo là số liệu có thể tăng hoặc giảm.  Biểu đồ và Tóm tắt là các số liệu nâng cao hơn Bộ đếm và Đồng hồ đo.  Biểu đồ đặt các quan sát vào các nhóm có thể định cấu hình mà sau đó bạn có thể sử dụng để tính toán lượng tử (ví dụ: phân vị thứ 95) trên máy chủ Prometheus. Tóm tắt tương tự như Biểu đồ, ngoại trừ việc chúng tính toán lượng tử ở phía máy khách qua cửa sổ thời gian trượt.  Tài liệu Prome‐ theus giải thích các loại số liệu sâu hơn.

Có ba điều chính bạn phải làm để tạo ứng dụng bằng thư viện Prometheus. Hãy cùng xem một ví dụ về trang bị dịch vụ Go. Trước tiên, bạn cần khởi động máy chủ HTTP để hiển thị các số liệu cho Prometheus để thu thập dữ liệu. Thư viện cung cấp trình xử lý HTTP đảm nhiệm việc mã hóa số liệu sang định dạng Prometheus. Việc thêm trình xử lý sẽ trông giống như thế này:

**Exposing Metrics** **|** **417**

```
func main() {
  // app code...
```

```
  http.Handle("/metrics",
    promhttp.HandlerFor(
      prometheus.DefaultGatherer,
      promhttp.HandlerOpts{},
  ))
```

```
  log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
```

Tiếp theo, bạn cần tạo và đăng ký số liệu. Ví dụ: nếu muốn hiển thị chỉ số Bộ đếm có tên là `items_handled_total`, bạn sẽ sử dụng mã tương tự như sau:

```
// create the counter
var totalItemsHandled = prometheus.NewCounter(
  prometheus.CounterOpts{
    Name: "items_handled_total",
    Help: "Total number of queue items handled.",
  },
)
```

```
// register the counter
prometheus.MustRegister(totalItemsHandled)
```

Cuối cùng, bạn cần cập nhật số liệu theo những gì đang diễn ra trong ứng dụng.  Tiếp tục ví dụ về Bộ đếm, bạn sẽ sử dụng phương thức `Inc()` của Bộ đếm để tăng nó:

```
func handleItem(item Item) {
```

```
  // item handling code...
```

```
  // increment the counter as we handle items
  totalItemsHandled.Inc()
}
```

Việc tạo ứng dụng bằng thư viện Prometheus tương đối đơn giản. Nhiệm vụ phức tạp hơn là xác định các số liệu mà ứng dụng của bạn sẽ hiển thị.  Trong các phần sau, chúng tôi sẽ thảo luận về các phương pháp hoặc triết lý khác nhau mà bạn có thể sử dụng làm điểm khởi đầu để chọn số liệu.

## USE Method

Phương pháp USE do Brendan Gregg đề xuất tập trung vào tài nguyên hệ thống. Khi sử dụng phương pháp này, bạn nắm bắt Mức sử dụng, Độ bão hòa và Lỗi (USE) cho từng tài nguyên mà ứng dụng của bạn sử dụng. Các tài nguyên này thường bao gồm CPU, bộ nhớ, đĩa, v.v. Chúng cũng có thể bao gồm các tài nguyên tồn tại trong phần mềm ứng dụng, chẳng hạn như hàng đợi, nhóm luồng, v.v.

**Phương pháp ĐỎ** Ngược lại với phương pháp USE, phương pháp RED tập trung nhiều hơn vào bản thân các dịch vụ thay vì các tài nguyên cơ bản. Ban đầu được đề xuất bởi Tom Wilkie, phương pháp RED nắm bắt Tỷ lệ, Lỗi và Thời lượng của các yêu cầu mà dịch vụ xử lý. Phương pháp RED có thể phù hợp hơn với các dịch vụ trực tuyến vì số liệu cung cấp cái nhìn sâu sắc về trải nghiệm của người dùng và cách họ cảm nhận dịch vụ theo quan điểm của họ.

## Bốn tín hiệu vàng

Một triết lý khác mà bạn có thể áp dụng là đo lường bốn tín hiệu vàng, như Google đề xuất trong *Kỹ thuật độ tin cậy của trang web* (O'Reilly). Google khuyên bạn nên đo bốn tín hiệu quan trọng cho mọi dịch vụ: Độ trễ, Lưu lượng truy cập, Lỗi và Độ bão hòa.  Bạn có thể nhận thấy rằng những số liệu này hơi giống với các số liệu được ghi lại như một phần của phương pháp RED, có bổ sung Độ bão hòa.

## App-Specific Metrics

Phương pháp USE, phương pháp RED và bốn tín hiệu vàng nắm bắt các số liệu chung có thể áp dụng trên hầu hết nếu không phải tất cả các ứng dụng. Có một loại chỉ số bổ sung hiển thị thông tin dành riêng cho ứng dụng. Ví dụ: mất bao lâu để thêm một mặt hàng vào giỏ hàng? Hoặc mất bao lâu để kết nối khách hàng với đại lý? Thông thường, các số liệu này tương quan với các chỉ số hiệu suất chính của doanh nghiệp (KPI).

Bất kể bạn chọn phương pháp nào, việc xuất số liệu từ ứng dụng của bạn đều rất quan trọng đối với sự thành công của ứng dụng. Sau khi có quyền truy cập vào các số liệu đó, bạn có thể xây dựng trang tổng quan để trực quan hóa hành vi của hệ thống, thiết lập cảnh báo để thông báo cho nhóm trực của bạn khi có sự cố và thực hiện phân tích xu hướng để rút ra thông tin kinh doanh có thể thúc đẩy tổ chức của bạn.

**Exposing Metrics** **|** **419**

## Dịch vụ thiết bị để theo dõi phân tán

Truy tìm phân tán cho phép bạn phân tích các ứng dụng bao gồm nhiều dịch vụ. Chúng cung cấp khả năng hiển thị về luồng thực thi của một yêu cầu khi nó đi qua các dịch vụ khác nhau tạo nên ứng dụng.  Như đã thảo luận trong Chương 9, các nền tảng dựa trên Kubernetes có thể cung cấp tính năng theo dõi phân tán dưới dạng dịch vụ nền tảng sử dụng các hệ thống như Jaeger hoặc Zipkin.  Tuy nhiên, tương tự như giám sát và đo lường, bạn phải cung cấp các dịch vụ để tận dụng tính năng theo dõi phân tán. Trong phần này, chúng ta sẽ khám phá cách trang bị các dịch vụ bằng Jaeger và OpenTracing. Đầu tiên, chúng ta sẽ thảo luận về cách khởi tạo một bộ theo dõi. Sau đó, chúng ta sẽ đi sâu vào cách tạo các nhịp trong một dịch vụ. *span* là một hoạt động được đặt tên, tính thời gian và là khối xây dựng của dấu vết phân tán. Cuối cùng, chúng ta sẽ khám phá cách truyền bá bối cảnh theo dõi từ dịch vụ này sang dịch vụ khác. Chúng ta sẽ sử dụng Go và thư viện Go làm ví dụ, nhưng các khái niệm này có thể áp dụng cho các ngôn ngữ lập trình khác.

**Đang khởi tạo Trình theo dõi** Trước khi có thể tạo các nhịp trong dịch vụ, bạn phải khởi tạo trình theo dõi.  Một phần của quá trình khởi tạo liên quan đến việc định cấu hình trình theo dõi theo môi trường mà ứng dụng đang chạy.  Người theo dõi cần biết tên dịch vụ, URL để gửi thông tin theo dõi, v.v. Đối với các cài đặt này, chúng tôi khuyên bạn nên sử dụng các biến môi trường thư viện máy khách Jaeger.  Ví dụ: bạn có thể đặt tên dịch vụ bằng biến môi trường `JAEGER_SERVICE_NAME`.

Ngoài việc định cấu hình trình theo dõi, bạn có thể tích hợp trình theo dõi với các số liệu và thư viện ghi nhật ký của mình khi bạn khởi tạo trình theo dõi. Trình theo dõi sử dụng thư viện số liệu để đưa ra các số liệu về những gì đang xảy ra với trình theo dõi, chẳng hạn như số lượng dấu vết và khoảng được lấy mẫu, số lượng khoảng được báo cáo thành công và các khoảng khác. Mặt khác, trình theo dõi tận dụng các thư viện ghi nhật ký để phát ra nhật ký khi gặp lỗi. Bạn cũng có thể định cấu hình trình theo dõi để ghi lại các khoảng thời gian, điều này khá hữu ích trong quá trình phát triển.

Để khởi tạo trình theo dõi Jaeger trong dịch vụ Go, bạn sẽ thêm mã vào ứng dụng của mình tương tự như sau. Trong trường hợp này, chúng tôi đang sử dụng Prometheus làm thư viện số liệu và thư viện ghi nhật ký tiêu chuẩn của Go:

```
package main
```

```
import (
       "log"
```

```
       jaeger "github.com/uber/jaeger-client-go"
       "github.com/uber/jaeger-client-go/config"
       "github.com/uber/jaeger-lib/metrics/prometheus"
)
```

```
func main() {
  // app initialization code...
```

```
  metricsFactory := prometheus.New()
```

```
  cfg := config.Configuration{}
  tracer, closer, err := cfg.NewTracer(
    config.Metrics(metricsFactory),
    config.Logger(jaeger.StdLogger),
  )
  if err != nil {
    log.Fatalf("error initializing tracer: %v", err)
  }
```

```
  defer closer.Close()
```

```
  // continue main()...
}
```

Tạo nhà máy số liệu Prometheus mà Jaeger có thể sử dụng để phát ra số liệu.

Tạo cấu hình Jaeger mặc định không có cấu hình được mã hóa cứng (thay vào đó hãy sử dụng các biến môi trường).

Tạo trình theo dõi mới từ cấu hình và cung cấp nhà máy số liệu cũng như trình ghi nhật ký thư viện chuẩn của Go.

Khi trình theo dõi được khởi tạo, chúng ta có thể bắt đầu tạo các nhịp trong dịch vụ của mình.

## Tạo nhịp

Bây giờ chúng ta đã có công cụ theo dõi, chúng ta có thể bắt đầu tạo các nhịp trong dịch vụ của mình. Giả sử dịch vụ nằm ở giữa luồng xử lý yêu cầu, dịch vụ cần giải tuần tự hóa thông tin nhịp đến từ dịch vụ trước đó và tạo một nhịp con. Ví dụ của chúng tôi là một dịch vụ HTTP, do đó ngữ cảnh span được truyền bá thông qua các tiêu đề HTTP. Đoạn mã sau trích xuất ngữ cảnh từ các tiêu đề và tạo một khoảng mới. Lưu ý rằng công cụ theo dõi mà chúng ta đã khởi tạo ở phần trước phải nằm trong phạm vi:

```
package main
```

```
import (
       "github.com/opentracing/opentracing-go"
       "github.com/opentracing/opentracing-go/ext"
       "net/http"
)
```

```
func (s server) handleListPayments(w http.ResponseWriter, req *http.Request) {
       spanCtx, err := s.tracer.Extract(
             opentracing.HTTPHeaders,
             opentracing.HTTPHeadersCarrier(req.Header),
       )
```

**Instrumenting Services for Distributed Tracing** **|** **421**

```
if err != nil {
       // handle the error
}
```

```
       span := opentracing.StartSpan(
             "listPayments",
             ext.RPCServerOption(spanCtx),
       )
       defer span.Finish()
}
```

Trích xuất thông tin ngữ cảnh từ các tiêu đề HTTP.

Tạo một khoảng mới bằng cách sử dụng bối cảnh khoảng được trích xuất.

Khi dịch vụ xử lý yêu cầu, nó có thể thêm các nhịp con vào khoảng chúng ta vừa tạo. Ví dụ: giả sử dịch vụ gọi một hàm để thực hiện truy vấn SQL. Chúng ta có thể sử dụng đoạn mã sau để tạo một khoảng con cho hàm và đặt tên hoạt động thành `listPayments`:

```
func listPayments(ctx context.Context) ([]Payment, error) {
  span, ctx := opentracing.StartSpanFromContext(ctx, "listPayments")
  defer span.Finish()
```

```
  // run sql query
}
```

**Truyền bá bối cảnh** Tính đến thời điểm này, chúng tôi đã tạo các nhịp trong cùng một dịch vụ hoặc quy trình. Khi có các dịch vụ khác liên quan đến việc xử lý yêu cầu, chúng tôi cần truyền bá bối cảnh theo dõi qua dây cho dịch vụ ở đầu bên kia. Như đã thảo luận ở phần trước, bạn có thể sử dụng tiêu đề HTTP để truyền bá ngữ cảnh.

Thư viện OpenTracing cung cấp các hàm trợ giúp mà bạn có thể sử dụng để đưa ngữ cảnh vào tiêu đề HTTP. Đoạn mã sau đây hiển thị một ví dụ sử dụng ứng dụng khách HTTP của thư viện chuẩn Go để tạo và gửi yêu cầu:

```
import (
    "github.com/opentracing/opentracing-go"
       "github.com/opentracing/opentracing-go/ext"
```

```
         "net/http"
)
```

```
// create an HTTP request
req, err := http.NewRequest("GET", serviceURL, nil)
if err != nil {
  // handle error
}
```

```
// inject context into the request's HTTP headers
ext.SpanKindRPCClient.Set(span)
ext.HTTPUrl.Set(span, url)
ext.HTTPMethod.Set(span, "GET")
span.Tracer().Inject(
  span.Context(),
  opentracing.HTTPHeaders,
  opentracing.HTTPHeadersCarrier(req.Header),
)
```

```
// send the request
resp, err := http.DefaultClient.Do(req)
```

Thêm thẻ để đánh dấu khoảng thời gian là phía máy khách của cuộc gọi dịch vụ.

Đưa ngữ cảnh span vào tiêu đề HTTP của yêu cầu.

Như chúng ta đã thảo luận qua các phần này, việc trang bị một ứng dụng để theo dõi liên quan đến việc khởi tạo một trình theo dõi, tạo các khoảng trong dịch vụ và truyền bá bối cảnh nhịp tới các dịch vụ khác.  Có chức năng bổ sung mà bạn nên khám phá, bao gồm gắn thẻ, ghi nhật ký và quản lý. Nếu nhóm nền tảng cung cấp dịch vụ theo dõi dưới dạng dịch vụ nền tảng thì bây giờ bạn đã biết cần những gì để tận dụng lợi thế của dịch vụ đó. **Tóm tắt** Có nhiều điều bạn có thể làm để giúp ứng dụng của mình chạy tốt hơn trong Kubernetes. Mặc dù hầu hết đều yêu cầu đầu tư thời gian và công sức để triển khai nhưng chúng tôi nhận thấy rằng chúng rất quan trọng để đạt được kết quả ở cấp độ sản xuất cho ứng dụng của bạn.  Khi bạn tích hợp các ứng dụng vào nền tảng của mình, hãy đảm bảo xem xét hướng dẫn được cung cấp trong chương này, bao gồm việc đưa cấu hình và bí mật vào thời gian chạy, chỉ định các yêu cầu và giới hạn tài nguyên, hiển thị thông tin tình trạng ứng dụng bằng cách sử dụng các thăm dò và trang bị ứng dụng bằng nhật ký, số liệu và dấu vết.

