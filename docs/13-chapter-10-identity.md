---
title: "CHAPTER 10 Identity"
---

# CHAPTER 10 Identity

Thiết lập danh tính của cả người dùng và khối lượng công việc của ứng dụng là mối quan tâm chính khi thiết kế và triển khai nền tảng Kubernetes. Không ai muốn được đưa tin về việc hệ thống của họ bị vi phạm.  Vì vậy, điều quan trọng là chúng tôi phải đảm bảo rằng chỉ những thực thể có đặc quyền phù hợp (con người hoặc ứng dụng) mới có thể truy cập vào các hệ thống cụ thể hoặc thực hiện một số hành động nhất định. Để làm được điều này, chúng tôi cần đảm bảo rằng có cả hệ thống Xác thực và Ủy quyền được triển khai. Như một sự bồi dưỡng:

- *Xác thực* là quá trình thiết lập danh tính của một ứng dụng hoặc người dùng.
- *Ủy quyền* là quá trình xác định những hành động mà ứng dụng hoặc người dùng có thể thực hiện sau khi chúng được xác thực.

Chương này chỉ tập trung vào xác thực. Điều đó không có nghĩa là việc ủy quyền không quan trọng và chúng tôi sẽ đề cập ngắn gọn về vấn đề này khi thích hợp. Để biết thêm thông tin, bạn chắc chắn nên nghiên cứu Kiểm soát truy cập dựa trên vai trò (RBAC) trong Kubernetes (có sẵn nhiều tài nguyên tuyệt vời) và đảm bảo rằng bạn có chiến lược vững chắc để triển khai nó cho các ứng dụng của riêng mình, để bạn hiểu các quyền được yêu cầu bởi bất kỳ ứng dụng bên ngoài nào mà bạn có thể triển khai. Thiết lập danh tính cho mục đích xác thực là yêu cầu chính của hầu hết mọi hệ thống phân tán. Một ví dụ đơn giản về điều này mà mọi người đều đã sử dụng là tên người dùng và mật khẩu. Cùng với nhau, thông tin sẽ xác định bạn là người dùng hệ thống. Trong bối cảnh này, *danh tính* cần có một vài thuộc tính:

- Nó cần phải được kiểm chứng. Nếu người dùng nhập tên người dùng và mật khẩu của họ, chúng tôi cần có thể truy cập cơ sở dữ liệu hoặc nguồn thông tin chính xác và so sánh các giá trị để đảm bảo rằng chúng chính xác. Trong trường hợp chứng chỉ TLS có thể được xuất trình, chúng tôi cần có khả năng xác minh chứng chỉ đó với Cơ quan cấp chứng chỉ (CA) phát hành đáng tin cậy.
- Nó cần phải là duy nhất.  Nếu danh tính được cung cấp cho chúng tôi không phải là duy nhất thì chúng tôi không thể xác định cụ thể người mang danh tính đó.  Tuy nhiên, chúng tôi chỉ cần duy trì tính duy nhất *trong phạm vi mong muốn của mình*—ví dụ: tên người dùng hoặc địa chỉ email.

Thiết lập danh tính cũng là tiền đề quan trọng để xử lý các mối lo ngại về ủy quyền. Trước khi có thể xác định phạm vi quyền truy cập tài nguyên nào sẽ được cấp, chúng tôi cần xác định duy nhất thực thể đang xác thực hệ thống.

Các cụm Kubernetes thường phục vụ nhiều đối tượng thuê trong đó nhiều người dùng và nhóm đang triển khai và vận hành nhiều ứng dụng trong một cụm duy nhất. Việc giải quyết quyền thuê trong Kubernetes đưa ra những thách thức (nhiều thách thức được đề cập trong cuốn sách này), trong đó có một vấn đề là danh tính.  Với ma trận các đặc quyền và tài nguyên phải được xem xét, chúng ta phải giải quyết nhiều tình huống triển khai và cấu hình.  Các nhóm phát triển phải có quyền truy cập vào ứng dụng của họ.  Các nhóm vận hành phải có quyền truy cập vào tất cả các ứng dụng và có thể cần quyền truy cập vào các dịch vụ nền tảng.  Giao tiếp giữa ứng dụng với ứng dụng nên được hạn chế giữa các ứng dụng.  Sau đó, danh sách tiếp tục.  Còn các dịch vụ chia sẻ thì sao? Đội an ninh? Công cụ triển khai? Đây đều là những mối quan tâm chung và làm tăng thêm độ phức tạp đáng kể cho việc cấu hình và bảo trì cụm. Hãy nhớ rằng, chúng ta cũng phải cập nhật những đặc quyền này bằng cách nào đó. Những điều này rất dễ mắc sai lầm. Nhưng tin tốt là Kubernetes có các khả năng cho phép chúng ta tích hợp với các hệ thống bên ngoài cũng như lập mô hình kiểm soát danh tính và quyền truy cập một cách an toàn.

Trong chương này, chúng ta sẽ bắt đầu thảo luận về danh tính  *người dùng* và các phương pháp khác nhau để xác thực người dùng với Kubernetes.  Sau đó, chúng ta sẽ chuyển sang các tùy chọn và mẫu để thiết lập danh tính *ứng dụng* trong cụm Kubernetes. Chúng ta sẽ xem cách xác thực ứng dụng với máy chủ API Kubernetes (để viết các công cụ tương tác trực tiếp với Kubernetes, chẳng hạn như toán tử). Chúng tôi cũng sẽ đề cập đến cách thiết lập danh tính ứng dụng duy nhất để cho phép các ứng dụng đó xác thực với nhau trong cụm, ngoài việc xác thực với các dịch vụ *bên ngoài* như AWS. **User Identity** Trong phần này, chúng tôi sẽ đề cập đến các phương pháp và mẫu để triển khai hệ thống nhận dạng *người dùng* mạnh mẽ trên (các) cụm Kubernetes của bạn. Trong ngữ cảnh này, chúng tôi xác định người dùng là con người sẽ tương tác trực tiếp với cụm (thông qua Kubectl CLI hoặc API).  Các thuộc tính nhận dạng (được mô tả ở phần trước) là chung đối với nhận dạng người dùng và ứng dụng, nhưng một số phương pháp sẽ khác nhau. Ví dụ: chúng tôi luôn muốn danh tính của mình có thể được xác minh và duy nhất; tuy nhiên, những thuộc tính này sẽ đạt được theo những cách khác nhau đối với người dùng sử dụng OpenID Connect (OIDC) so với ứng dụng sử dụng mã thông báo tài khoản dịch vụ.

## Phương thức xác thực

Có một số phương thức xác thực khác nhau dành cho người vận hành Kubernetes và mỗi phương thức đều có điểm mạnh và điểm yếu riêng.  Để phù hợp với chủ đề cốt lõi của cuốn sách này, điều cần thiết là phải hiểu các trường hợp sử dụng cụ thể của bạn, đánh giá những gì sẽ hiệu quả với bạn, tích hợp với hệ thống của bạn, cung cấp trải nghiệm người dùng (UX) và cung cấp chế độ bảo mật mà tổ chức của bạn yêu cầu. Trong phần này, chúng tôi sẽ đề cập đến từng phương pháp thiết lập danh tính *người* *dùng* và sự cân bằng của họ đồng thời mô tả một số mẫu thường được sử dụng mà chúng tôi đã triển khai tại hiện trường. Một số phương pháp được mô tả ở đây dành riêng cho nền tảng và gắn liền với chức năng có sẵn của một số nhà cung cấp đám mây nhất định, trong khi các phương pháp khác là không phụ thuộc vào nền tảng. Mức độ tích hợp của một hệ thống vào bối cảnh công nghệ hiện tại của bạn chắc chắn sẽ là yếu tố quyết định xem có nên áp dụng nó hay không. Sự cân bằng giữa chức năng bổ sung có sẵn trong công cụ mới với tính dễ bảo trì của việc tích hợp với ngăn xếp hiện tại. Ngoài việc cung cấp danh tính, một số phương pháp được mô tả cũng có thể cung cấp mã hóa.  Ví dụ: luồng được mô tả cho phương thức cơ sở hạ tầng khóa công khai (PKI) cung cấp các chứng chỉ có thể được sử dụng trong giao tiếp Bảo mật lớp truyền tải lẫn nhau (mTLS). Tuy nhiên, mã hóa không phải là trọng tâm của chương này và chỉ là một lợi ích ngẫu nhiên từ các phương pháp cấp nhận dạng đó.

**Bí mật được chia sẻ** Bí mật được chia sẻ là một phần (hoặc bộ) thông tin duy nhất được thực thể gọi và máy chủ nắm giữ. Ví dụ: khi một ứng dụng cần kết nối với cơ sở dữ liệu MySQL, nó có thể sử dụng kết hợp tên người dùng và mật khẩu để xác thực.  Phương pháp này yêu cầu cả hai bên đều có quyền truy cập vào sự kết hợp đó dưới một hình thức nào đó. Bạn phải tạo một mục nhập trong MySQL với thông tin đó, sau đó phân phối bí mật cho bất kỳ ứng dụng gọi điện nào có thể cần đến nó. Hình 10-1 cho thấy mẫu này, với ứng dụng phụ trợ lưu trữ thông tin xác thực hợp lệ cần được giao diện người dùng trình bày để có quyền truy cập.

*Hình 10-1. Luồng bí mật được chia sẻ.*

Kubernetes cung cấp hai tùy chọn cho phép bạn sử dụng mô hình bí mật chung để xác thực với máy chủ API. Trong phương pháp đầu tiên, bạn có thể cung cấp cho máy chủ API danh sách tên người dùng ánh xạ các giá trị được phân tách bằng dấu phẩy (CSV) (và các nhóm tùy chọn) thành mã thông báo tĩnh. Khi bạn muốn xác thực với máy chủ API, bạn có thể cung cấp mã thông báo dưới dạng mã thông báo Bearer trong tiêu đề Ủy quyền HTTP.  Kubernetes sẽ coi yêu cầu đến từ người dùng được ánh xạ và hành động tương ứng.

Phương pháp khác là cung cấp cho máy chủ API một CSV chứa tên người dùng (và các nhóm tùy chọn) và ánh xạ mật khẩu. Với phương thức này được định cấu hình, người dùng có thể cung cấp thông tin xác thực được mã hóa base64 trong tiêu đề Ủy quyền Cơ bản HTTP.

Kubernetes không có tài nguyên hoặc đối tượng được gọi là Người dùng hoặc Nhóm. Đây chỉ là những tên được xác định trước nhằm mục đích nhận dạng trong RBAC RoleBindings. Người dùng có thể được ánh xạ từ tệp tĩnh sang mã thông báo hoặc mật khẩu (như được mô tả trước đó), có thể được lấy từ CN của chứng chỉ x509 hoặc có thể được đọc dưới dạng trường từ yêu cầu OAuth, v.v. Phương pháp xác định người dùng và nhóm hoàn toàn phụ thuộc vào phương thức xác thực đang sử dụng và Kubernetes không có cách nào để xác định hoặc quản lý chúng trong nội bộ. Theo quan điểm của chúng tôi, mẫu này là một thế mạnh của API vì nó cho phép chúng tôi đưa vào nhiều cách triển khai khác nhau và giao những mối quan tâm đó cho các hệ thống được thiết kế riêng để xử lý chúng.

Cả hai phương pháp này đều có điểm yếu nghiêm trọng và không được khuyến khích. Một số điểm yếu này là do cách triển khai dành riêng cho Kubernetes và một số điểm yếu là do mô hình bí mật chung mà chúng ta sẽ thảo luận sau.  Trong Kubernetes, các vấn đề chính là:

- Các tệp mã thông báo và/hoặc mật khẩu tĩnh phải được lưu trữ (ở dạng văn bản thuần túy) ở một nơi nào đó mà máy chủ API có thể truy cập được. Điều này ít rủi ro hơn so với ban đầu, bởi vì nếu ai đó có thể xâm phạm máy chủ API và có quyền truy cập vào nút đó, bạn sẽ có nhiều điều phải lo lắng hơn là tệp mật khẩu không được mã hóa. Tuy nhiên, quá trình cài đặt Kubenetes hầu hết được tự động hóa và tất cả nội dung cần thiết để thiết lập phải được lưu trữ trong kho lưu trữ. Kho lưu trữ này phải được bảo mật, kiểm tra và cập nhật. Điều này mở ra một lĩnh vực tiềm ẩn khác cho sự bất cẩn hoặc các hành vi xấu làm rò rỉ thông tin xác thực.
- Cả mã thông báo tĩnh và kết hợp tên người dùng/mật khẩu đều không có ngày hết hạn.  Nếu bất kỳ thông tin xác thực nào bị xâm phạm thì hành vi vi phạm phải được xác định nhanh chóng và khắc phục bằng cách xóa thông tin xác thực liên quan và khởi động lại máy chủ API.
- Mọi sửa đổi đối với các tệp thông tin xác thực này đều yêu cầu máy chủ API phải được khởi động lại. Trong thực tế (và trong sự cô lập) điều này khá tầm thường.  Tuy nhiên, nhiều tổ chức đang chuyển dần khỏi việc can thiệp thủ công vào phần mềm và máy chủ đang chạy của họ. Thay đổi cấu hình hiện nay chủ yếu là quá trình xây dựng lại và triển khai lại thay vì chỉ đơn giản là SSH vào máy (gia súc thay vì thú cưng). Vì thế, sửa đổi cấu hình máy chủ API và khởi động lại các quy trình có thể là một hành động phức tạp hơn.

Ngoài những nhược điểm cụ thể của Kubernetes vừa được mô tả, mô hình bí mật được chia sẻ còn gặp phải một nhược điểm khác. Nếu tôi là một thực thể không đáng tin cậy, làm cách nào tôi có thể xác thực một cửa hàng bí mật *ngay từ đầu* để nhận được danh tính thích hợp? Chúng ta sẽ xem xét kỹ hơn vấn đề  *giới thiệu bảo mật* này và cách giải quyết trong “Nhận dạng ứng dụng/khối lượng công việc” ở trang 288.

**Cơ sở hạ tầng khóa công khai**

Phần này giả sử bạn đã quen thuộc với các khái niệm PKI.

Mô hình PKI sử dụng chứng chỉ và khóa để nhận dạng và xác thực duy nhất người dùng với Kubernetes.  Kubernetes sử dụng rộng rãi PKI để bảo mật thông tin liên lạc giữa tất cả các thành phần cốt lõi của hệ thống. Có thể định cấu hình Tổ chức phát hành chứng chỉ (CA) và chứng chỉ theo nhiều cách, nhưng chúng tôi sẽ chứng minh điều đó bằng kubeadm, phương pháp thường thấy nhất trong trường (và phương pháp cài đặt thực tế cho Kubernetes ngược dòng).

Sau khi cài đặt cụm Kubernetes, bạn thường nhận được tệp kubeconfig có thông tin chi tiết về người dùng `kubernetes-admin`. Tệp này về cơ bản là khóa gốc của cụm. Thông thường, tệp kubeconfig này được gọi là *admin.conf* và tương tự như sau:

```
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: <.. SNIP ...>
    server: https://127.0.0.1:32770
  name: kind-kind
contexts:
- context:
    cluster: kind-kind
    user: kind-kind
  name: kind-kind
current-context: kind-kind
kind: Config
preferences: {}
users:
- name: kind-kind
  user:
    client-certificate-data: <.. SNIP ...>
    client-key-data: <.. SNIP ...>
```

Để xác định người dùng rằng điều này sẽ xác thực chúng ta với cụm, trước tiên chúng ta cần giải mã base64 trường `client-certificate-data` và sau đó hiển thị nội dung bằng cách sử dụng cái gì đó như `openssl`:

```
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number: 2587742639643938140 (0x23e98238661bcd5c)
    Signature Algorithm: sha256WithRSAEncryption
        Issuer: CN=kubernetes
        Validity
            Not Before: Jul 25 19:48:42 2020 GMT
            Not After : Jul 25 19:48:44 2021 GMT
        Subject: O=system:masters, CN=kubernetes-admin
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    <.. SNIP ...>
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Key Usage: critical
                Digital Signature, Key Encipherment
            X509v3 Extended Key Usage:
                TLS Web Client Authentication
    Signature Algorithm: sha256WithRSAEncryption
         <.. SNIP ...>
```

Từ chứng chỉ, chúng tôi thấy rằng nó được cấp bởi Kubernetes CA và xác định Người dùng là `kubernetes-admin` (trường chủ đề `CN`) trong nhóm `system:masters`. Khi sử dụng chứng chỉ x509, mọi Tổ chức (O=) có mặt đều được Kubernetes coi là nhóm mà người dùng nên được coi là một phần trong đó.  Chúng ta sẽ thảo luận về một số phương pháp nâng cao xung quanh cấu hình và quyền của người dùng và nhóm ở phần sau của chương này. Trong ví dụ trước, chúng ta đã thấy cấu hình mặc định cho người dùng `kubernetes-admin`, một tên mặc định dành riêng cho phép các đặc quyền quản trị trên toàn cụm.  Cũng sẽ hữu ích khi xem cách định cấu hình việc cung cấp chứng chỉ để xác định những người dùng hệ thống thông thường khác, những người sau đó có thể được cấp quyền phù hợp bằng hệ thống RBAC.  Việc cung cấp và duy trì một tập hợp lớn các thành phần chứng chỉ là một nhiệm vụ khó khăn nhưng Kubernetes có thể giúp chúng ta bằng cách sử dụng một số tài nguyên tích hợp.

Để luồng CSR được mô tả bên cạnh hoạt động chính xác, trình quản lý bộ điều khiển cần được định cấu hình với các tham số `--cluster-signing-cert-file` và `--` `cluster-signing-key-file` như hiển thị ở đây:

```
spec:
  containers:
  - command:
    - kube-controller-manager
```

```
    - --cluster-signing-cert-file=/etc/kubernetes/pki/ca.crt
    - --cluster-signing-key-file=/etc/kubernetes/pki/ca.key
    # Additional flags removed for brevity
    image: k8s.gcr.io/kube-controller-manager:v1.17.3
```

Bất kỳ thực thể nào có quyền RBAC thích hợp đều có thể gửi đối tượng Yêu cầu ký chứng chỉ tới API Kubernetes.  Nếu người dùng có thể  *tự gửi*, điều này có nghĩa là chúng tôi cần cung cấp cơ chế để người dùng gửi những yêu cầu đó.  Một cách để thực hiện việc này là định cấu hình rõ ràng các quyền để cho phép nhóm `system:anony` `mous` Người dùng và / hoặc `system:unauthenticated` gửi và truy xuất CSR. Nếu không có điều này, theo định nghĩa, bất kỳ người dùng chưa được xác thực nào cũng sẽ không thể bắt đầu quá trình cho phép họ được xác thực.  Tuy nhiên, chúng tôi chắc chắn nên cảnh giác với cách tiếp cận này vì chúng tôi không bao giờ muốn cấp cho người dùng chưa được xác thực bất kỳ quyền truy cập nào vào máy chủ API Kubernetes.  Do đó, cách phổ biến để cung cấp dịch vụ tự phục vụ cho CSR là cung cấp một cổng thông tin hoặc bản tóm tắt mỏng trên Kubernetes sẽ chạy với các quyền thích hợp. Người dùng có thể đăng nhập vào cổng bằng một số thông tin xác thực khác (thường là SSO) và bắt đầu luồng CSR này (như trong Hình 10-2).

![Hình](/img/p301-78.jpg)

*Hình 10-2. Luồng CSR.*

Trong quy trình này, người dùng có thể tạo khóa riêng cục bộ rồi gửi khóa này qua cổng thông tin. Hoặc cổng thông tin có thể tạo khóa riêng cho từng người dùng và trả lại chúng cùng với chứng chỉ đã được phê duyệt cho người dùng.  Việc tạo có thể được thực hiện bằng cách sử dụng `openssl` hoặc bất kỳ công cụ/thư viện nào khác. CSR phải chứa siêu dữ liệu mà người dùng muốn mã hóa vào chứng chỉ x509 của họ, bao gồm tên người dùng và bất kỳ nhóm bổ sung nào mà họ nên tham gia.  Ví dụ sau tạo yêu cầu chứng chỉ xác định người dùng là *john*:

```
$ openssl req -new -key john.key -out john.csr -subj "/CN=john"
$ openssl req -in john.csr -text
Certificate Request:
    Data:
        Version: 0 (0x0)
        Subject: CN=john
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (1024 bit)
                Modulus:
                    <.. SNIP ...>
                Exponent: 65537 (0x10001)
        Attributes:
            a0:00
    Signature Algorithm: sha256WithRSAEncryption
         <.. SNIP ...>
```

Sau khi tạo CSR, chúng tôi có thể gửi nó đến cụm thông qua cổng thông tin của chúng tôi trong tài nguyên Certifica-teSigningRequest. Sau đây là ví dụ về yêu cầu dưới dạng đối tượng YAML, nhưng cổng thông tin của chúng tôi có thể sẽ áp dụng điều này theo chương trình thông qua API Kubernetes thay vì xây dựng YAML theo cách thủ công:

```
cat <<EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1beta1
kind: CertificateSigningRequest
metadata:
  name: john
spec:
  request: $(cat john.csr | base64 | tr -d '\n')
  usages:
  - client auth
EOF
```

Điều này tạo ra một đối tượng CSR trong Kubernetes có trạng thái `pending`, đang chờ phê duyệt. Đối tượng CSR này chứa yêu cầu ký tên (được mã hóa base64) và tên người dùng của người yêu cầu. Nếu sử dụng mã thông báo Tài khoản dịch vụ để xác thực với API Kubernetes (như Pod sẽ làm trong quy trình tự động), thì tên người dùng sẽ là tên Tài khoản dịch vụ.  Trong ví dụ sau, tôi đã được xác thực với API Kubernetes với tư cách là người dùng `kubernetes-admin` và nó xuất hiện trong trường Người yêu cầu.  Nếu sử dụng cổng thông tin, chúng tôi sẽ thấy Tài khoản dịch vụ được chỉ định cho thành phần cổng thông tin đó.

```
$ kubectl get csr
NAME     AGE   REQUESTOR            CONDITION
my-app   17h   kubernetes-admin     Pending
```

Trong khi yêu cầu đang chờ xử lý, người dùng chưa được cấp bất kỳ chứng chỉ nào. Giai đoạn tiếp theo liên quan đến quản trị viên cụm (hoặc người dùng có quyền thích hợp) phê duyệt CSR. Điều này cũng có thể được tự động hóa nếu danh tính của người dùng có thể được xác định theo chương trình.  Phê duyệt sẽ cấp lại chứng chỉ cho người dùng. Chứng chỉ này có thể được sử dụng để xác nhận danh tính trên cụm Kubernetes đó.  Vì lý do này, điều quan trọng là phải thực hiện xác minh rằng người gửi yêu cầu  *chính là* mà họ tuyên bố.  Điều này có thể đạt được bằng cách thêm một số siêu dữ liệu nhận dạng bổ sung vào CSR và có quy trình tự động xác thực thông tin dựa trên danh tính được xác nhận hoặc bằng cách có quy trình ngoài phạm vi để xác minh danh tính của người dùng.

Khi CSR đã được phê duyệt, chứng chỉ (trong trường `status` của CSR) có thể được truy xuất và sử dụng (kết hợp với khóa riêng của họ) để liên lạc TLS với API Kubernetes.  Trong quá trình triển khai cổng thông tin của chúng tôi, CSR sẽ được hệ thống cổng thông tin lấy và cung cấp cho người dùng yêu cầu sau khi họ đăng nhập lại và kiểm tra lại cổng thông tin:

```
apiVersion: certificates.k8s.io/v1beta1
kind: CertificateSigningRequest
metadata:
  name: my-app
# Additional fields removed for brevity
status:
  certificate: <.. SNIP ...>
  conditions:
  - lastUpdateTime: "2020-03-04T15:45:30Z"
    message: This CSR was approved by kubectl certificate approve.
    reason: KubectlApprove
    type: Approved
```

Khi giải mã chứng chỉ, chúng ta có thể thấy nó chứa thông tin nhận dạng liên quan (*john*) trong trường CN:

```
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            66:82:3f:cc:10:3f:aa:b1:df:5b:c5:42:cf:cb:5b:44:e1:45:49:7f
    Signature Algorithm: sha256WithRSAEncryption
        Issuer: CN=kubernetes
        Validity
            Not Before: Mar  4 15:41:00 2020 GMT
            Not After : Mar  4 15:41:00 2021 GMT
        Subject: CN=john
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    <.. SNIP ...>
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Extended Key Usage:
                TLS Web Client Authentication
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Subject Key Identifier:
                EE:8E:E5:CC:98:41:78:4A:AE:32:75:52:1C:DC:DD:D0:9B:95:E0:81
```

```
    Signature Algorithm: sha256WithRSAEncryption
         <.. SNIP ...>
```

Cuối cùng, chúng ta có thể tạo một kubeconfig chứa khóa riêng và chứng chỉ được phê duyệt sẽ cho phép chúng ta giao tiếp với máy chủ API Kubernetes với tư cách là người dùng  *john*.  Chứng chỉ mà chúng tôi nhận được từ quy trình CSR trước đó sẽ đi vào trường `client-certificate-data` được hiển thị ở đây trong kubeconfig:

```
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: <.. SNIP ...>
    server: https://127.0.0.1:32770
  name: kind-kind
contexts:
- context:
    cluster: kind-kind
    user: kind-kind
  name: kind-kind
current-context: kind-kind
kind: Config
preferences: {}
users:
- name: kind-kind
  user:
    client-certificate-data: <.. SNIP ...>
    client-key-data: <.. SNIP ...>
```

Chúng tôi đã thấy việc triển khai mô hình này trong lĩnh vực mà theo đó hệ thống tự động cung cấp chứng chỉ dựa trên một số thông tin xác thực SSO có thể kiểm chứng hoặc phương pháp xác thực khác.  Khi được tự động hóa, các hệ thống này có thể thành công nhưng chúng tôi không khuyến khích sử dụng chúng.  Việc dựa vào chứng chỉ x509 làm phương thức xác thực chính cho người dùng Kubernetes sẽ gây ra một số vấn đề:

- Các chứng chỉ được cung cấp thông qua luồng CSR Kubernetes không thể bị thu hồi trước khi hết hạn. Hiện tại không có hỗ trợ cho danh sách thu hồi chứng chỉ của việc ghim Giao thức trạng thái chứng chỉ trực tuyến (OSCP) trong Kubernetes.
- PKI bổ sung cần được cung cấp, hỗ trợ và duy trì, ngoài việc tạo và duy trì một thành phần chịu trách nhiệm cung cấp chứng chỉ dựa trên xác thực bên ngoài.
- Chứng chỉ x509 có dấu thời gian hết hạn và các dấu thời gian này phải được giữ tương đối ngắn để giảm rủi ro nếu một cặp (khóa/chứng chỉ) bị xâm phạm. Khoảng thời gian tồn tại ngắn ngủi này có nghĩa là có sự thay đổi lớn về chứng chỉ và chúng phải được phân phối cho người dùng thường xuyên để đảm bảo duy trì quyền truy cập nhất quán vào cụm.
- Cần phải có cách để xác minh danh tính của bất kỳ ai yêu cầu chứng chỉ. Trong một hệ thống tự động, bạn có thể thiết kế các cách thực hiện việc này thông qua bên ngoài siêu dữ liệu có thể kiểm chứng được. Trong trường hợp không có siêu dữ liệu như vậy, việc xác minh ngoài băng tần thường quá tốn thời gian để có thể thực hiện được, đặc biệt là với thời hạn sử dụng ngắn của chứng chỉ như đã lưu ý trước đó.
- Chứng chỉ được bản địa hóa thành một cụm. Trong thực tế, chúng tôi thấy nhiều cụm Kubernetes (từ 10 đến 100) trên các dự án và nhóm. Việc yêu cầu thông tin xác thực duy nhất cho mỗi cụm sẽ làm tăng độ phức tạp của việc lưu trữ và duy trì thông tin xác thực liên quan. Điều này dẫn đến trải nghiệm người dùng xuống cấp.

Hãy nhớ rằng ngay cả khi không sử dụng chứng chỉ làm phương thức xác thực chính, bạn vẫn nên giữ *admin.conf* kube-config ở nơi nào đó an toàn. Nếu vì bất kỳ lý do gì mà các phương thức xác thực khác không khả dụng thì phương pháp này có thể hoạt động như một giải pháp kính vỡ dành cho quản trị viên để truy cập vào cụm.

**Kết nối OpenID (OIDC)**

Theo quan điểm của chúng tôi, lựa chọn tốt nhất khi thiết lập xác thực và nhận dạng người dùng với Kubernetes là tích hợp với hệ thống hoặc nhà cung cấp Đăng nhập một lần hiện có. Hầu hết mọi tổ chức đều đã có giải pháp như Okta, Auth0, Google hoặc thậm chí LDAP/AD nội bộ, cung cấp một nơi duy nhất để người dùng xác thực và có quyền truy cập vào hệ thống nội bộ.  Đối với những thứ như xác thực (trong đó bảo mật là yếu tố quan trọng), việc thuê ngoài để giải quyết vấn đề phức tạp là một lựa chọn chắc chắn trừ khi bạn có những yêu cầu rất chuyên biệt.

Những hệ thống này có nhiều lợi thế. Chúng được xây dựng trên các tiêu chuẩn được hiểu rõ và hỗ trợ rộng rãi. Họ hợp nhất tất cả việc quản lý tài khoản người dùng và quyền truy cập vào một hệ thống được bảo mật tốt duy nhất, giúp việc bảo trì và xóa tài khoản/quyền truy cập trở nên đơn giản.  Ngoài ra, khi sử dụng khung OIDC chung, chúng cũng cho phép người dùng truy cập các ứng dụng hạ nguồn mà không để lộ thông tin đăng nhập vào các hệ thống đó.  Một ưu điểm khác là nhiều cụm Kubernetes trên nhiều môi trường có thể tận dụng một nhà cung cấp danh tính duy nhất, giảm sự khác biệt giữa các cấu hình cụm.

Kubernetes hỗ trợ OIDC trực tiếp dưới dạng cơ chế xác thực (như trong Hình 10-3). Nếu tổ chức của bạn đang sử dụng nhà cung cấp danh tính hiển thị các điểm cuối OIDC có liên quan thì việc định cấu hình Kubernetes để tận dụng lợi thế này thật đơn giản.

![Hình](/img/p306-79.jpg)

*Hình 10-3. luồng OIDC. Được sao chép từ tài liệu chính thức của Kubernetes.*

Tuy nhiên, có một số trường hợp có thể cần hoặc muốn có một số công cụ bổ sung để cung cấp chức năng bổ sung hoặc cải thiện trải nghiệm người dùng. Thứ nhất, nếu tổ chức của bạn có nhiều nhà cung cấp danh tính thì cần phải sử dụng bộ tổng hợp OIDC.  Kubernetes chỉ hỗ trợ xác định một nhà cung cấp danh tính duy nhất trong các tùy chọn cấu hình của nó và bộ tổng hợp OIDC có khả năng hoạt động như một trung gian duy nhất cho nhiều nhà cung cấp khác (OIDC hoặc các phương thức khác). Chúng tôi đã sử dụng Dex (một dự án hộp cát trong Tổ chức Điện toán Đám mây) nhiều lần thành công trước đây, mặc dù các tùy chọn phổ biến khác như Keycloak và UAA cũng cung cấp chức năng tương tự.

Hãy nhớ rằng xác thực nằm trong đường dẫn quan trọng để truy cập cụm.  Dex, Keycloak và UAA đều có thể cấu hình ở nhiều mức độ khác nhau và bạn nên tối ưu hóa độ khả dụng cũng như độ ổn định khi triển khai các giải pháp này.  Những công cụ này là gánh nặng bảo trì bổ sung và phải được định cấu hình, cập nhật và bảo mật.  Trong lĩnh vực này, chúng tôi luôn cố gắng nhấn mạnh sự cần thiết phải hiểu và sở hữu bất kỳ sự phức tạp bổ sung nào được đưa vào môi trường và cụm của bạn.

Mặc dù việc định cấu hình máy chủ API để sử dụng OIDC rất đơn giản nhưng phải chú ý đến việc cung cấp trải nghiệm người dùng liền mạch cho người dùng trong cụm.  OIDC các giải pháp sẽ trả về mã thông báo nhận dạng chúng tôi (khi đăng nhập thành công);  tuy nhiên, chúng tôi yêu cầu kubeconfig được định dạng chính xác để truy cập và thực hiện các thao tác trên cụm. Khi chúng tôi sớm sử dụng trường hợp này trong trường, các đồng nghiệp của chúng tôi đã phát triển một giao diện người dùng web đơn giản có tên Gangway để tự động hóa quá trình đăng nhập thông qua nhà cung cấp OIDC và tạo kubeconfig tuân thủ từ mã thông báo được trả về (hoàn chỉnh với các điểm cuối và chứng chỉ có liên quan). Mặc dù OIDC là phương pháp xác thực ưa thích của chúng tôi nhưng nó không phù hợp với mọi trường hợp và có thể cần phải có các phương pháp phụ.  OIDC (như được xác định trong thông số kỹ thuật) yêu cầu người dùng đăng nhập trực tiếp thông qua giao diện web của nhà cung cấp danh tính. Điều này là vì lý do rõ ràng, để đảm bảo người dùng thực sự chỉ cung cấp thông tin xác thực cho nhà cung cấp đáng tin cậy chứ không phải cho ứng dụng tiêu dùng. Yêu cầu này có thể gây ra sự cố trong trường hợp người dùng robot yêu cầu quyền truy cập vào hệ thống.  Điều này thường xảy ra đối với các công cụ tự động hóa như hệ thống CI/CD và những công cụ khác không thể đáp ứng thách thức về thông tin xác thực dựa trên web.

Trong những trường hợp này, chúng tôi đã thấy một số mô hình/giải pháp khác nhau:

- Trong trường hợp người dùng robot bị ràng buộc với các tài khoản được quản lý tập trung, có thể triển khai plugin xác thực kubectl để đăng nhập vào hệ thống bên ngoài và nhận mã thông báo phản hồi. Kubernetes có thể được định cấu hình để xác minh mã thông báo này thông qua phương thức xác thực mã thông báo webhook.  Phương pháp này có thể sẽ yêu cầu một số mã hóa tùy chỉnh để tạo trình tạo mã thông báo/máy chủ webhook.
- Đối với các trường hợp khác, chúng tôi nhận thấy người dùng quay lại sử dụng xác thực dựa trên chứng chỉ cho các tài khoản robot không cần được quản lý tập trung.  Tất nhiên, điều này có nghĩa là bạn cần quản lý việc cấp và luân chuyển chứng chỉ nhưng không yêu cầu bất kỳ thành phần tùy chỉnh nào.
- Một giải pháp thay thế thủ công nhưng hiệu quả khác là tạo Tài khoản dịch vụ cho công cụ và sử dụng mã thông báo được tạo để truy cập API. Nếu công cụ đang chạy *trong* cụm thì công cụ đó có thể sử dụng thông tin xác thực được gắn trực tiếp vào Pod.  Nếu công cụ này *nằm ngoài* cụm, chúng tôi có thể sao chép và dán mã thông báo theo cách thủ công vào một vị trí an toàn mà công cụ có thể truy cập và sử dụng vị trí đó khi thực hiện lệnh gọi kubectl hoặc API. Tài khoản dịch vụ được đề cập chi tiết hơn trong “Mã thông báo tài khoản dịch vụ (SAT)” trên trang 293.

### Triển khai các quyền có đặc quyền tối thiểu cho người dùng

Bây giờ chúng ta đã thấy các cách khác nhau có thể triển khai danh tính và xác thực, hãy chuyển sang chủ đề ủy quyền liên quan. Cuốn sách này không thể đi sâu vào cách bạn nên định cấu hình RBAC trên các cụm của mình. Điều này có thể sẽ khác nhau đáng kể giữa các ứng dụng, môi trường và nhóm. Tuy nhiên, chúng tôi muốn mô tả một mẫu mà chúng tôi đã triển khai thành công trong lĩnh vực này xoay quanh nguyên tắc đặc quyền tối thiểu khi thiết kế vai trò truy cập quản trị.

Cho dù bạn chọn sử dụng cách tiếp cận theo cụm cho mỗi nhóm hay cách tiếp cận theo cụm nhiều bên thuê, bạn có thể sẽ có những người dùng *quản trị viên cấp cao* trong nhóm vận hành chịu trách nhiệm định cấu hình, nâng cấp và duy trì môi trường. Mặc dù các nhóm riêng lẻ phải có quyền hạn chế dựa trên quyền truy cập mà họ yêu cầu, nhưng những quản trị viên này sẽ có toàn quyền kiểm soát toàn bộ cụm và do đó có khả năng vô tình thực hiện các hành động phá hoại cao hơn.

Trong một thế giới lý tưởng, tất cả các hoạt động và truy cập cụm sẽ được thực hiện bằng một quy trình tự động—có thể là GitOps hoặc thứ gì đó tương tự.  Tuy nhiên, trên thực tế mà nói, chúng tôi thường xuyên thấy người dùng truy cập riêng lẻ vào các cụm và nhận thấy mô hình sau đây là một cách hiệu quả để hạn chế các vấn đề tiềm ẩn.  Ví dụ: thật hấp dẫn khi liên kết trực tiếp vai trò quản trị viên với tên người dùng/danh tính của một nhà điều hành cụ thể, chỉ để họ xóa nội dung nào đó quan trọng trong khi tải nhầm kubeconfig. Nó không bao giờ nên xảy ra cho đến khi nó xảy ra! Kubernetes hỗ trợ khái niệm  *mạo danh* và với điều này, chúng tôi có thể tạo ra trải nghiệm hoạt động gần giống với  *sudo* trên hệ thống Linux bằng cách hạn chế các quyền mặc định của người dùng và yêu cầu họ nâng cao quyền để thực hiện các lệnh nhạy cảm.  Thực tế mà nói, chúng tôi muốn cho phép những người dùng này xem mọi thứ theo mặc định nhưng cố tình nâng cao đặc quyền của họ để có thể viết. Mô hình này làm giảm đáng kể khả năng xảy ra kịch bản trước đó.

Hãy cùng tìm hiểu cách bạn có thể triển khai mẫu nâng cao đặc quyền vừa được mô tả.  Chúng ta sẽ giả định rằng danh tính người dùng của nhóm vận hành đều là một phần của nhóm `ops-team` trong Kubernetes. Như đã đề cập trước đó, Kubernetes không có khái niệm xác định về nhóm, vì vậy ý của chúng tôi là những người dùng đó đều có các thuộc tính bổ sung trong danh tính Kubernetes của họ (chứng chỉ x509, xác nhận quyền sở hữu OIDC, v.v.) để xác định họ là một phần của nhóm.

Chúng tôi tạo ClusterRoleBinding cho phép người dùng trong nhóm `ops-team` truy cập vào `view` ClusterRole tích hợp sẵn, đây là thứ mang lại cho chúng tôi quyền truy cập chỉ đọc mặc định:

```
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: cluster-admin-view
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: ops-team
```

Bây giờ chúng tôi tạo ClusterRoleBinding để cho phép người dùng `cluster-admin` của chúng tôi có quyền `cluster-admin` ClusterRole trên cụm. Hãy nhớ rằng, chúng ta không ràng buộc

ClusterRole này trực tiếp vào nhóm `ops-team` của chúng tôi. Không người dùng nào có thể *trực tiếp* xác định là người dùng `cluster-admin`;  đây sẽ là người dùng được *mạo danh* và các quyền của họ *được thừa nhận* bởi một người dùng được xác thực khác:

```
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: cluster-admin-crb
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: User
  name: cluster-admin
```

Cuối cùng, chúng tôi tạo một ClusterRole có tên `cluster-admin-impersonator` cho phép mạo danh người dùng `cluster-admin` và ClusterRoleBinding liên kết khả năng đó với mọi người trong nhóm `ops-team`:

```
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: cluster-admin-impersonator
rules:
- apiGroups: [""]
  resources: ["users"]
  verbs: ["impersonate"]
  resourceNames: ["cluster-admin"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: cluster-admin-impersonate
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin-impersonator
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: ops-team
```

Bây giờ, hãy sử dụng kubeconfig cho người dùng (john) trong nhóm `ops-team` để xem cách nâng cao đặc quyền hoạt động trong thực tế:

```
$ kubectl get configmaps
No resources found.
```

```
$ kubectl create configmap my-config --from-literal=test=test
Error from server (Forbidden): configmaps is forbidden: User "john"
```

```
cannot create resource "configmaps" in API group "" in the namespace "default"
```

```
$ kubectl --as=cluster-admin create configmap my-config --from-literal=test=test
configmap/my-config created
```

Chúng tôi đã sử dụng thiết lập trước đó cho người dùng quản trị, mặc dù việc triển khai điều gì đó tương tự cho mọi người dùng (có nhóm  *team-a*, vai trò chế độ xem  *team-a* và người dùng quản trị viên  *team-a*) là một mô hình vững chắc giúp loại bỏ rất nhiều khả năng xảy ra sai lầm tốn kém. Ngoài ra, một trong những điều tuyệt vời về phương pháp mạo danh vừa mô tả là tất cả những điều này được thực hiện trong nhật ký kiểm tra Kubernetes, vì vậy chúng ta có thể thấy người dùng ban đầu đăng nhập, mạo danh quản trị viên cụm rồi thực hiện hành động.

### Nhận dạng ứng dụng/khối lượng công việc

Trong phần trước, chúng ta đã thấy các phương pháp và mẫu chính để thiết lập danh tính người dùng Kubernetes là con người cũng như cách họ có thể xác thực với cụm. Trong phần này, chúng ta sẽ xem xét cách chúng ta có thể thiết lập danh tính cho khối lượng công việc chạy trong cụm. Có ba trường hợp sử dụng chính mà chúng tôi sẽ kiểm tra:

- Khối lượng công việc tự nhận dạng khối lượng công việc khác trong cụm, để có khả năng thiết lập xác thực lẫn nhau giữa chúng nhằm tăng cường bảo mật.
- Khối lượng công việc tự xác định để có được quyền truy cập thích hợp vào chính API Kubernetes. Đây là trường hợp sử dụng phổ biến cho các bộ điều khiển tùy chỉnh cần xem và hành động trên tài nguyên Kubernetes.
- Khối lượng công việc tự nhận dạng và xác thực với các dịch vụ bên ngoài.  Đây có thể là bất kỳ thứ gì nằm ngoài cụm nhưng chủ yếu sẽ là các dịch vụ của nhà cung cấp đám mây chạy trên AWS, GCP, v.v.

Trong “Nhận dạng mạng” ở trang 289, chúng ta sẽ xem xét hai trong số các công cụ Giao diện mạng vùng chứa (CNI) phổ biến nhất (Calico và Cilium) và xem cách chúng có thể chỉ định danh tính và hạn chế quyền truy cập, chủ yếu cho trường hợp sử dụng đầu tiên mà chúng tôi vừa mô tả. Thứ hai, chúng tôi sẽ chuyển sang mã thông báo tài khoản dịch vụ (SAT) và mã thông báo tài khoản dịch vụ dự kiến (PSAT). Đây là các nguyên hàm Kubernetes linh hoạt và quan trọng cho phép nhận dạng khối lượng công việc với khối lượng công việc (trường hợp sử dụng đầu tiên) ngoài việc là cơ chế chính để xác định khối lượng công việc theo chính API Kubernetes (trường hợp sử dụng thứ hai).

Tiếp theo, chúng tôi sẽ đề cập đến các tùy chọn trong đó danh tính của ứng dụng được chính nền tảng cung cấp. Trường hợp sử dụng phổ biến nhất mà chúng tôi thấy trong lĩnh vực này là khối lượng công việc cần quyền truy cập vào dịch vụ AWS và chúng tôi sẽ xem xét ba phương pháp chính khả thi hiện nay. Cuối cùng, chúng tôi sẽ mở rộng khái niệm về nhận dạng qua trung gian nền tảng để xem xét công cụ nhằm cung cấp một mô hình nhận dạng nhất quán trên nhiều nền tảng và môi trường.

ments.  Tính linh hoạt của phương pháp này có thể được sử dụng để bao gồm tất cả các trường hợp sử dụng mà chúng tôi đã đề cập và chúng tôi sẽ cho thấy đây có thể là một khả năng rất mạnh mẽ như thế nào. Trước khi triển khai bất kỳ mẫu nào được mô tả trong phần này, bạn nên đánh giá chắc chắn các yêu cầu của mình vì chúng liên quan đến việc thiết lập nhận dạng khối lượng công việc với khối lượng công việc.  Thông thường, việc thiết lập khả năng này là một hoạt động ở cấp độ nâng cao và phần lớn các tổ chức có thể không cần phải giải quyết chủ đề này, ít nhất là ở giai đoạn đầu.

### Bí mật được chia sẻ

Hầu hết các cuộc thảo luận xung quanh bí mật chung về nhận dạng người dùng cũng áp dụng cho nhận dạng ứng dụng; tuy nhiên, có một số sắc thái và hướng dẫn bổ sung dựa trên kinh nghiệm thực tế.

Khi chúng tôi đã có sẵn các bí mật mà máy khách và máy chủ đều biết, làm cách nào để xoay vòng chúng một cách an toàn khi hết hạn? Lý tưởng nhất là chúng tôi muốn những bí mật này có thời hạn sử dụng cố định để giảm thiểu thiệt hại tiềm ẩn nếu một bí mật bị xâm phạm. Ngoài ra, vì chúng được  *chia sẻ* nên chúng cần được phân phối lại cho cả ứng dụng khách và máy chủ. Vault của Hashicorp là một ví dụ nổi bật về kho lưu trữ bí mật của doanh nghiệp và có tính năng tích hợp với nhiều công cụ gần đạt được mục tiêu giải quyết vấn đề đồng bộ hóa lại này. Tuy nhiên, Vault cũng gặp phải vấn đề về giới thiệu an toàn mà chúng tôi gặp phải lần đầu trong phần “Nhận dạng người dùng” ở trang 274. Đây là vấn đề chúng tôi gặp phải khi cố gắng đảm bảo rằng bí mật chung được phân phối an toàn cho cả khách hàng và thực thể phục vụ *trước khi* chúng tôi thiết lập bất kỳ mô hình nhận dạng và xác thực nào (con gà và quả trứng). Bất kỳ nỗ lực nào ban đầu nhằm tạo ra bí mật giữa hai thực thể đều có thể bị xâm phạm, phá vỡ sự đảm bảo của chúng tôi về danh tính và xác thực duy nhất.

Bất chấp những sai sót đã được thảo luận, các bí mật được chia sẻ có một lợi thế mạnh mẽ ở chỗ nó là một mô hình được hầu hết tất cả người dùng và ứng dụng hỗ trợ và hiểu rõ. Điều này làm cho nó trở thành một lựa chọn mạnh mẽ cho khả năng hoạt động đa nền tảng. Chúng ta sẽ xem cách giải quyết vấn đề giới thiệu an toàn cho Vault và Kubernetes bằng các phương pháp xác thực nâng cao hơn ở phần sau của chương này.  Sau khi Vault được định cấu hình an toàn bằng các phương pháp đó, đó là một lựa chọn tốt (và chúng tôi đã triển khai nhiều lần) vì nhiều vấn đề liên quan đến bí mật chung sẽ được giảm thiểu.

### Nhận dạng mạng

Các nguyên tắc cơ bản của mạng như địa chỉ IP, VPN, tường lửa, v.v., trước đây đã được sử dụng như một dạng nhận dạng để kiểm soát ứng dụng nào có quyền truy cập vào dịch vụ nào.  Tuy nhiên, trong hệ sinh thái bản địa trên nền tảng đám mây, các phương pháp này đang bị phá vỡ và các mô hình đang thay đổi. Theo kinh nghiệm của chúng tôi, điều quan trọng là phải giáo dục các nhóm trong toàn tổ chức (đặc biệt là mạng và bảo mật) về những thay đổi này cũng như cách thực hành có thể (và nên) thích ứng để đón nhận và thích ứng với chúng.  Quá thường xuyên điều này được đáp ứng với sự phản kháng xung quanh những lo ngại về an ninh và/hoặc kiểm soát. Trên thực tế, bạn có thể đạt được hầu hết mọi tư thế nếu cần và cần dành thời gian để hiểu *yêu cầu thực tế* của các nhóm, thay vì mắc kẹt trong các chi tiết triển khai.

Trong môi trường dựa trên vùng chứa, khối lượng công việc chia sẻ ngăn xếp mạng và các máy cơ bản.  Khối lượng công việc ngày càng ngắn hạn và thường xuyên di chuyển giữa các nút. Điều này dẫn đến sự thay đổi liên tục về địa chỉ IP và thay đổi mạng. Trong thế giới đa đám mây và dựa trên API, mạng không còn là ranh giới chính nữa. Các cuộc gọi thường xảy ra với các dịch vụ bên ngoài của nhiều nhà cung cấp, mỗi nhà cung cấp có thể cần một cách để chứng minh danh tính của các ứng dụng gọi điện của chúng tôi. Các nguyên tắc mạng truyền thống (cấp nền tảng) hiện tại (địa chỉ IP máy chủ, tường lửa, v.v.) không còn phù hợp để thiết lập nhận dạng khối lượng công việc và nếu được sử dụng thì chỉ nên được sử dụng như một lớp bảo vệ bổ sung theo chiều sâu. Điều này không có nghĩa là các nguyên tắc mạng  *nói chung* là xấu nhưng chúng phải có bối cảnh khối lượng công việc bổ sung để có hiệu quả. Trong phần này, chúng ta sẽ xem xét cách các tùy chọn CNI cung cấp mức độ nhận dạng cho các cụm Kubernetes và cách tận dụng chúng tốt nhất. Các nhà cung cấp CNI có thể ngữ cảnh hóa các yêu cầu và cung cấp danh tính bằng cách kết hợp các nguyên tắc mạng và siêu dữ liệu được truy xuất từ API Kubernetes.  Chúng ta sẽ xem xét ngắn gọn một số triển khai CNI phổ biến nhất và xem chúng có thể cung cấp những khả năng gì.

### Calico

Calico cung cấp khả năng thực thi chính sách mạng ở lớp 3 (Mạng) và 4 (Truyền tải) của Mô hình OSI, cho phép người dùng hạn chế giao tiếp giữa các Pod dựa trên Không gian tên, nhãn và siêu dữ liệu khác của chúng. Tất cả việc thực thi này được kích hoạt bằng cách sửa đổi cấu hình mạng `iptables`/`ipvs`) để cho phép/không cho phép địa chỉ IP. Calico cũng hỗ trợ đưa ra các quyết định chính sách dựa trên Tài khoản dịch vụ bằng cách sử dụng thành phần có tên Dikastes khi được sử dụng kết hợp với proxy Envoy (Envoy độc lập hoặc được triển khai như một phần của lưới dịch vụ như Istio). Cách tiếp cận này cho phép thực thi ở lớp 7 (Ứng dụng), dựa trên các thuộc tính của giao thức ứng dụng (tiêu đề, v.v.) và danh tính mật mã có liên quan (chứng chỉ, v.v.).

Theo mặc định, Istio (Đặc phái viên) sẽ chỉ thực hiện mTLS và đảm bảo rằng khối lượng công việc phải có chứng chỉ được ký bởi Istio CA (Citadel).  Dikastes chạy như một sidecar cùng với Envoy như một plug-in, như chúng ta có thể thấy trong sơ đồ kiến trúc trong Hình 10-3. Đặc phái viên xác minh CA trước khi tham khảo ý kiến của Dikastes để đưa ra quyết định về việc chấp nhận hay từ chối yêu cầu.  Dikastes đưa ra quyết định này dựa trên các đối tượng Calico NetworkPolicy hoặc GlobalNetworkPolicy do người dùng xác định:

```
apiVersion: projectcalico.org/v3
kind: GlobalNetworkPolicy
metadata:
  name: summary
```

```
spec:
  selector: app == 'summary'
  ingress:
    - action: Allow
      source:
        serviceAccounts:
          names: ["customer"]
        NamespaceSelector: app == 'bank'
  egress:
    - action: Allow
```

Quy tắc trước đó chỉ định rằng chính sách sẽ được áp dụng cho bất kỳ Pod nào có nhãn `app: summary` và hạn chế quyền truy cập vào các Pod gọi từ Tài khoản dịch vụ `customer` (trong Không gian tên có nhãn `app: bank`).  Điều này hoạt động vì mặt phẳng điều khiển Calico (tác nhân nút Felix) tính toán các quy tắc bằng cách đối chiếu các Pod đang chạy trong một Tài khoản dịch vụ cụ thể với địa chỉ IP của chúng và sau đó đồng bộ hóa thông tin này với Dikastes thông qua ổ cắm Unix.

Việc xác minh ngoài băng tần này rất quan trọng vì nó giảm thiểu nguy cơ tấn công tiềm ẩn trong môi trường Istio. Istio lưu trữ nội dung PKI của từng Tài khoản dịch vụ ở dạng Bí mật trong cụm.  Nếu không có xác minh bổ sung này, kẻ tấn công có thể đánh cắp Bí mật đó sẽ có thể giả dạng Tài khoản dịch vụ đã được xác nhận (bằng cách hiển thị các nội dung PKI đó), mặc dù nó có thể không chạy như tài khoản đó.

![Hình](/img/p313-80.jpg)

*Hình 10-4. Sơ đồ kiến trúc sử dụng Dikastes with Envoy.*

Nếu đội của bạn đã tận dụng Calico, thì Dikastes có thể cung cấp thêm một lớp phòng thủ có chiều sâu và chắc chắn nên được xem xét.  Tuy nhiên, nó yêu cầu Istio hoặc một số giải pháp lưới khác (ví dụ: Envoy độc lập) phải có sẵn và chạy trong môi trường để xác thực danh tính do khối lượng công việc đưa ra. Những tuyên bố này không thể xác minh độc lập bằng mật mã mà dựa vào mạng lưới hiện diện với mọi Dịch vụ được kết nối. Bản thân điều này đã làm tăng thêm mức độ phức tạp không hề nhỏ và sự đánh đổi cần được đánh giá cẩn thận. Điểm mạnh của phương pháp này là Calico và Istio đều hoạt động đa nền tảng, vì vậy thiết lập này có thể được sử dụng để thiết lập danh tính cho các ứng dụng chạy cả bật và tắt Kubernetes trong một môi trường (trong khi một số tùy chọn mà chúng ta sẽ thấy chỉ dành cho Kubernetes).

**Cilium** Giống như Calico, Cilium cũng cung cấp khả năng thực thi chính sách mạng ở lớp 3 và 4, cho phép người dùng hạn chế giao tiếp giữa các Pod dựa trên Không gian tên của họ và siêu dữ liệu khác (ví dụ: nhãn). Cilium cũng hỗ trợ (không cần công cụ bổ sung) khả năng áp dụng chính sách ở lớp 7 và hạn chế quyền truy cập vào Dịch vụ thông qua Tài khoản dịch vụ.

Không giống như Calico, việc thực thi ở Cilium không dựa trên địa chỉ IP (và cập nhật cấu hình mạng nút).  Thay vào đó, Cilium tính toán danh tính cho từng Pod/điểm cuối duy nhất (dựa trên một số bộ chọn) và mã hóa các danh tính này vào từng gói. Sau đó, nó sẽ thực thi xem có nên cho phép các gói hay không dựa trên các danh tính này bằng cách sử dụng móc nối nhân eBPF tại các điểm khác nhau trong đường dẫn dữ liệu. Hãy cùng khám phá ngắn gọn cách Cilium tính toán danh tính cho điểm cuối (Pod). Kết quả liệt kê các điểm cuối Cilium cho một ứng dụng được hiển thị trong đoạn mã sau. Chúng tôi đã bỏ qua danh sách nhãn trong đoạn mã nhưng đã thêm một nhãn bổ sung vào Pod cuối cùng trong danh sách (`deathstar-657477f57d-zzz65`) không có trên 4 Pod còn lại. Do đó, chúng ta có thể thấy rằng Pod cuối cùng được gán một *danh tính khác* với bốn Pod trước đó. Ngoài nhãn khác nhau duy nhất đó, tất cả các Pod trong Triển khai đều chia sẻ Không gian tên, Tài khoản dịch vụ và một số nhãn Kubernetes tùy ý khác.

```
$ kubectl exec -it -n kube-system cilium-oid9h -- cilium endpoint list
NAMESPACE     NAME                              ENDPOINT ID   IDENTITY ID
default       deathstar-657477f57d-jpzgb        1474          1597
default       deathstar-657477f57d-knxrl        2151          1597
default       deathstar-657477f57d-xw2tr        16            1597
default       deathstar-657477f57d-xz2kk        2237          1597
default       deathstar-657477f57d-zzz65        1             57962
```

Nếu chúng tôi loại bỏ nhãn khác nhau, nhóm `deathstar-657477f57d-zzz65` sẽ được gán lại danh tính giống như bốn nhóm ngang hàng của nó. Mức độ chi tiết này mang lại cho chúng tôi rất nhiều sức mạnh và tính linh hoạt khi chỉ định danh tính cho từng Pod. Cilium triển khai API NetworkPolicy gốc Kubernetes và giống như Calico cũng thể hiện các khả năng đầy đủ tính năng hơn dưới dạng các đối tượng CiliumNetworkPolicy và Cil- iumClusterwideNetworkPolicy:

```
apiVersion: "cilium.io/v2"
kind: CiliumNetworkPolicy
metadata:
  name: "k8s-svc-account"
spec:
  endpointSelector:
    matchLabels:
```

```
      io.cilium.k8s.policy.serviceaccount: leia
  ingress:
  - fromEndpoints:
    - matchLabels:
        io.cilium.k8s.policy.serviceaccount: luke
    toPorts:
    - ports:
      - port: '80'
        protocol: TCP
      rules:
        http:
        - method: GET
          path: "/public$"
```

Trong ví dụ này, chúng tôi đang sử dụng bộ chọn nhãn `io.cilium.k8s.policy.*` đặc biệt để nhắm mục tiêu các Tài khoản dịch vụ cụ thể trong cụm. Sau đó, Cilium sử dụng sổ đăng ký danh tính (mà chúng ta đã thấy trước đây) để hạn chế/cho phép truy cập khi cần thiết. Trong chính sách hiển thị, chúng tôi đang hạn chế quyền truy cập vào đường dẫn `/public` trên cổng 80 cho các Pod có Tài khoản dịch vụ `leia`. Chúng tôi chỉ cho phép truy cập từ các Pod có Tài khoản dịch vụ `luke`. Giống như Calico, Cilium là nền tảng đa nền tảng nên có thể được sử dụng trên các môi trường Kubernetes và không phải Kubernetes. Cilium  bắt buộc phải có mặt với mọi Dịch vụ được kết nối để có thể xác minh danh tính, do đó, độ phức tạp chung của thiết lập mạng của bạn có thể tăng lên theo phương pháp này.  Tuy nhiên, Cilium không yêu cầu thành phần lưới dịch vụ để hoạt động.

### Mã thông báo tài khoản dịch vụ (SAT)

Tài khoản dịch vụ là tài khoản nguyên thủy trong Kubernetes cung cấp danh tính cho các nhóm Pod.  Mọi Pod đều chạy dưới một Tài khoản dịch vụ.  Nếu Tài khoản dịch vụ không được quản trị viên tạo trước và gán cho một Nhóm, thì chúng sẽ được chỉ định một Tài khoản dịch vụ mặc định cho Không gian tên mà chúng cư trú.

Mã thông báo Tài khoản dịch vụ là Mã thông báo web JSON (JWT) được tạo dưới dạng Bí mật Kubernetes.  Mỗi Tài khoản dịch vụ (bao gồm Tài khoản dịch vụ mặc định) có một Bí mật tương ứng chứa JWT. Trừ khi có quy định khác, các mã thông báo này được gắn vào từng Pod chạy trong Tài khoản dịch vụ đó và có thể được sử dụng để gửi yêu cầu tới API Kubernetes (và như phần này hiển thị, các dịch vụ khác).

Tài khoản dịch vụ Kubernetes cung cấp cách gán danh tính cho một tập hợp khối lượng công việc. Sau đó, các quy tắc Kiểm soát truy cập dựa trên vai trò (RBAC) có thể được áp dụng trong cụm để giới hạn phạm vi truy cập cho một Tài khoản dịch vụ cụ thể.  Tài khoản dịch vụ là cách mà chính Kubernetes thường xác thực quyền truy cập trong cụm vào API:

```
apiVersion: v1
kind: ServiceAccount
metadata:
  name: default
  namespace: default
secrets:
- name: default-token-mf9v2
```

Khi Tài khoản dịch vụ được tạo, Bí mật liên quan cũng được tạo có chứa JWT duy nhất xác định tài khoản:

```
apiVersion: v1
data:
  ca.crt: <.. SNIP ...>
  namespace: ZGVmYXVsdA==
  token: <.. SNIP ...>
kind: Secret
metadata:
  annotations:
    kubernetes.io/service-account.name: default
    kubernetes.io/service-account.uid: 59aee446-b36e-420f-99eb-a68895084c98
  name: default-token-mf9v2
  namespace: default
type: kubernetes.io/service-account-token
```

Theo mặc định, Pod sẽ tự động nhận được mã thông báo Tài khoản dịch vụ `default` cho Không gian tên của chúng được gắn nếu chúng không chỉ định Tài khoản dịch vụ cụ thể để sử dụng. Điều này có thể (và nên) bị vô hiệu hóa để đảm bảo rằng tất cả mã thông báo Tài khoản dịch vụ được gắn rõ ràng vào Pod và phạm vi truy cập của chúng được hiểu và xác định rõ ràng (thay vì quay lại và giả sử mặc định).

Để chỉ định Tài khoản dịch vụ cho một Pod, hãy sử dụng trường `serviceAccountName` trong thông số Pod:

```
apiVersion: v1
kind: Pod
metadata:
  name: my-pod
spec:
  serviceAccountName: my-pod-sa
# Additional fields removed for brevity
```

Điều này sẽ khiến Bí mật của Tài khoản Dịch vụ (chứa mã thông báo) được gắn vào Pod tại `/var/run/secrets/kubernetes.io/serviceaccount/`.  Ứng dụng có thể truy xuất mã thông báo và sử dụng nó trong yêu cầu tới các ứng dụng/dịch vụ khác trong cụm.

Ứng dụng đích có thể xác minh mã thông báo được cung cấp bằng cách gọi API Kubernetes `TokenReview`:

```
curl -X "POST" "https://<kubernetes API IP>:<kubernetes API Port>\
/apis/authentication.k8s.io/v1/tokenreviews" \
```

```
     -H 'Authorization: Bearer <token>' \
     -H 'Content-Type: application/json; charset=utf-8' \
     -d $'{
  "kind": "TokenReview",
  "apiVersion": "authentication.k8s.io/v1",
  "spec": {
    "token": "<token to verify>"
  }
}'
```

Mã thông báo này là Bí mật được gắn vào Pod của ứng dụng đích, cho phép nó giao tiếp với máy chủ API.

Mã thông báo này là mã mà ứng dụng gọi điện đã trình bày làm bằng chứng nhận dạng.

API Kubernetes sẽ phản hồi bằng siêu dữ liệu về mã thông báo cần xác minh, ngoài việc nó đã được xác thực hay chưa:

```
{
  "kind": "TokenReview",
    "apiVersion": "authentication.k8s.io/v1",
    "metadata": {
        "creationTimestamp": null
    },
    "spec": {
        "token": "<token to verify>"
    },
    "status": {
        "authenticated": true,
        "user": {
            "username": "system:serviceaccount:default:default",
            "uid": "4afdf4d0-46d2-11e9-8716-005056bf4b40",
            "groups": [
                "system:serviceaccounts",
                "system:serviceaccounts:default",
                "system:authenticated"
            ]
        }
    }
}
```

Luồng trước đó được hiển thị trong Hình 10-5.

![Hình](/img/p318-81.jpg)

*Hình 10-5. Mã thông báo tài khoản dịch vụ.*

Mã thông báo Tài khoản dịch vụ đã là một phần của Kubernetes từ rất sớm và cung cấp khả năng tích hợp chặt chẽ với nền tảng ở định dạng có thể sử dụng được (JWT). Chúng tôi với tư cách là nhà điều hành cũng có quyền kiểm soát khá chặt chẽ về tính hợp lệ của chúng vì mã thông báo sẽ bị vô hiệu nếu Tài khoản dịch vụ hoặc Bí mật bị xóa. Tuy nhiên, chúng có một số tính năng khiến việc sử dụng chúng làm định danh không được tối ưu. Quan trọng nhất, mã thông báo nằm trong phạm vi Tài khoản dịch vụ cụ thể, do đó không thể xác thực bất kỳ thứ gì có phạm vi chi tiết hơn, chẳng hạn như Pod hoặc một vùng chứa duy nhất. Chúng tôi cũng cần thêm chức năng cho các ứng dụng của mình nếu muốn sử dụng và xác minh mã thông báo dưới dạng hình thức nhận dạng khách hàng.  Điều này liên quan đến việc gọi API TokenReview bằng một số thành phần tùy chỉnh.

Mã thông báo cũng nằm trong phạm vi một cụm duy nhất, vì vậy, chúng tôi không thể sử dụng mã thông báo Tài khoản dịch vụ do một cụm phát hành làm tài liệu nhận dạng cho các dịch vụ gọi từ các cụm khác mà không để lộ API TokenReview của từng cụm và mã hóa một số siêu dữ liệu bổ sung về cụm nơi yêu cầu bắt nguồn. Tất cả những điều này làm tăng thêm độ phức tạp đáng kể cho quá trình thiết lập, vì vậy chúng tôi khuyên bạn không nên đi theo con đường này như một phương pháp nhận dạng/xác thực dịch vụ liên cụm.

Để đảm bảo rằng các quyền có thể được cấp cho các ứng dụng một cách chi tiết phù hợp, phải tạo các Tài khoản dịch vụ duy nhất cho từng khối lượng công việc yêu cầu quyền truy cập vào máy chủ API Kubernetes.  Ngoài ra, nếu khối lượng công việc  *không* yêu cầu quyền truy cập vào máy chủ API Kubernetes, hãy vô hiệu hóa việc gắn mã thông báo Tài khoản dịch vụ bằng cách chỉ định trường `automountServiceAccountToken: false` trên đối tượng `ServiceAccount`. Ví dụ: điều này có thể được đặt trên Tài khoản dịch vụ mặc định cho Không gian tên để tắt tính năng tự động gắn mã thông báo xác thực. Trường này cũng có thể được đặt trên đối tượng `Pod` nhưng lưu ý rằng trường `Pod` được ưu tiên nếu nó được đặt ở cả hai vị trí.

### Mã thông báo tài khoản dịch vụ dự kiến (PSAT)

Bắt đầu với Kubernetes v1.12, có một phương pháp nhận dạng bổ sung có sẵn được xây dựng dựa trên ý tưởng về mã thông báo tài khoản dịch vụ nhưng tìm cách giải quyết một số điểm yếu (chẳng hạn như thiếu TTL, phạm vi rộng và tính kiên trì).

```
Để luồng PSAT hoạt động chính xác, máy chủ API Kubernetes cần được cấu hình
bằng các khóa tham số được hiển thị ở đây (tuy nhiên tất cả đều có thể cấu hình
được):
   spec:
     containers:
     - command:
       - kube-apiserver
       - --service-account-signing-key-file=/etc/kubernetes/pki/sa.key
       - --service-account-key-file=/etc/kubernetes/pki/sa.pub
       - --service-account-issuer=api
       - --service-account-api-audiences=api
       # Additional flags removed for brevity
       image: k8s.gcr.io/kube-apiserver:v1.17.3
```

Quy trình thiết lập và xác minh danh tính tương tự như phương pháp SAT. Tuy nhiên, thay vì yêu cầu Pod/ứng dụng của chúng tôi đọc mã thông báo Tài khoản dịch vụ được tự động gắn kết, thay vào đó, bạn gắn mã thông báo Tài khoản dịch vụ dự kiến dưới dạng Khối lượng. Thao tác này cũng đưa mã thông báo vào Pod, nhưng bạn có thể chỉ định TTL và đối tượng tùy chỉnh cho mã thông báo:

```
apiVersion: v1
kind: Pod
metadata:
  name: test
  labels:
    app: test
spec:
  serviceAccountName: test
  containers:
  - name: test
    image: ubuntu:bionic
    command: ['sh', '-c', 'echo Hello Kubernetes! && sleep 3600']
    volumeMounts:
    - mountPath: /var/run/secrets/tokens
      name: app-token
  volumes:
  - name: app-token
    projected:
      sources:
      - serviceAccountToken:
          audience: api
          expirationSeconds: 600
          path: app-token
```

Trường `audience` rất quan trọng vì nó ngăn chặn các ứng dụng đích sử dụng mã thông báo từ ứng dụng gọi điện và cố gắng giả dạng ứng dụng gọi điện.  Đối tượng phải luôn được xác định phạm vi chính xác tùy thuộc vào ứng dụng đích. Trong trường hợp này, chúng tôi đang tìm cách giao tiếp với chính máy chủ API.

Khi sử dụng PSAT, phải tạo và sử dụng Tài khoản dịch vụ được chỉ định.  Kubernetes không gắn PSAT cho Tài khoản dịch vụ mặc định của Không gian tên.

Ứng dụng gọi điện có thể đọc mã thông báo được chiếu và sử dụng mã thông báo đó trong các yêu cầu trong cụm. Ứng dụng đích có thể xác minh mã thông báo bằng cách gọi API `TokenReview` và chuyển mã thông báo đã nhận. Với phương pháp PSAT, quá trình đánh giá cũng sẽ xác minh rằng TTL chưa hết hạn và sẽ trả về siêu dữ liệu bổ sung về ứng dụng trình bày, bao gồm thông tin cụ thể về Pod. Điều này mang lại phạm vi chặt chẽ hơn so với các kỳ thi SAT thông thường (chỉ xác nhận Tài khoản dịch vụ).

```
// Additional fields removed for brevity
"extra": {
  "authentication.kubernetes.io/pod-name": ["test"],
  "authentication.kubernetes.io/pod-uid":
    ["8b9bc1be-c71f-4551-aeb9-2759887cbde0"]
}
```

Như được hiển thị trong Hình 10-6, không có sự khác biệt thực sự giữa bản thân các luồng SAT và PSAT (ngoài việc máy chủ xác minh trường `audience`), chỉ có sự khác biệt về tính hợp lệ và mức độ chi tiết của danh tính được xác nhận bởi mã thông báo. Trường `audience` rất quan trọng vì nó xác định người nhận mã thông báo dự kiến. Để tuân theo thông số kỹ thuật chính thức của JWT, API sẽ từ chối mã thông báo có đối tượng không khớp với đối tượng được chỉ định trong cấu hình máy chủ API.

![Hình](/img/p320-82.jpg)

*Hình 10-6. Mã thông báo Tài khoản dịch vụ dự kiến.*

Mã thông báo Tài khoản dịch vụ dự kiến là một bổ sung tương đối gần đây nhưng cực kỳ mạnh mẽ cho bộ tính năng của Kubernetes. Về bản thân, chúng cung cấp khả năng tích hợp chặt chẽ với chính nền tảng, chúng cung cấp các TTL có thể định cấu hình và chúng có phạm vi chặt chẽ (các Pod riêng lẻ).  Chúng cũng có thể được sử dụng làm khối xây dựng để xây dựng các mẫu thậm chí còn mạnh mẽ hơn (như chúng ta sẽ thấy trong các phần sau).

### Nhận dạng nút trung gian trên nền tảng

Trong trường hợp tất cả khối lượng công việc đang chạy trên một nền tảng đồng nhất (ví dụ: AWS), thì chính nền tảng đó có thể xác định và gán danh tính cho khối lượng công việc nhờ siêu dữ liệu theo ngữ cảnh mà chúng sở hữu về khối lượng công việc.

Danh tính không được xác nhận bởi chính khối lượng công việc mà được xác định dựa trên các thuộc tính của nó bởi nhà cung cấp ngoài băng tần.  Nhà cung cấp trả lại khối lượng công việc một thông tin xác thực để chứng minh danh tính có thể được sử dụng để liên lạc với các dịch vụ khác trên nền tảng. Sau đó, việc các dịch vụ khác xác minh thông tin xác thực đó trở nên đơn giản hơn vì chúng cũng nằm trên cùng một nền tảng cơ bản. Trên AWS, phiên bản EC2 có thể yêu cầu thông tin xác thực để kết nối với một dịch vụ khác như bộ chứa S3. Nền tảng AWS kiểm tra siêu dữ liệu của phiên bản và có thể cung cấp thông tin xác thực theo vai trò cụ thể cho phiên bản để thực hiện kết nối, như trong Hình 10-7.

![Hình](/img/p321-83.jpg)

*Hình 10-7. Nhận dạng qua trung gian nền tảng.*

Hãy nhớ rằng nền tảng vẫn phải thực hiện *ủy quyền* theo yêu cầu để đảm bảo rằng danh tính đang được sử dụng có các quyền thích hợp. Phương pháp này chỉ được sử dụng để *xác thực* yêu cầu.

Nhiều nhà cung cấp đám mây đưa ra chức năng được mô tả trong phần này. Chúng tôi chọn tập trung vào công cụ áp dụng và tích hợp với Amazon Web Services (AWS) vì đây là nhà cung cấp mà chúng tôi thường thấy nhất trong lĩnh vực này.

### Phương thức/công cụ xác thực nền tảng AWS

AWS cung cấp giải pháp nhận dạng mạnh mẽ ở cấp nút thông qua API siêu dữ liệu EC2.  Đây là ví dụ về hệ thống trung gian nền tảng, trong đó nền tảng (AWS) có thể xác định danh tính của thực thể gọi dựa trên một số thuộc tính nội tại mà không cần thực thể đó tự xác nhận bất kỳ thông tin xác thực/xác nhận danh tính nào.  Sau đó, nền tảng có thể cung cấp thông tin xác thực an toàn cho phiên bản (ví dụ: dưới dạng vai trò) cho phép phiên bản đó truy cập bất kỳ dịch vụ nào được xác định bởi các chính sách liên quan. Nhìn chung, điều này được gọi là Quản lý danh tính và quyền truy cập (IAM). Mô hình này củng cố cách AWS (và nhiều nhà cung cấp khác) cung cấp quyền truy cập an toàn vào các dịch vụ đám mây của riêng họ. Tuy nhiên, với sự gia tăng của các container và các mô hình ứng dụng nhiều bên thuê khác, hệ thống nhận dạng/xác thực trên mỗi nút này bị hỏng và yêu cầu các công cụ bổ sung cũng như các phương pháp thay thế. Trong phần này, chúng ta sẽ xem xét ba tùy chọn công cụ chính mà chúng ta gặp phải tại hiện trường. Chúng tôi sẽ đề cập đến kube2iam và kiam, hai công cụ riêng biệt có chung mô hình triển khai gần đúng (và do đó có những ưu điểm và nhược điểm tương tự). Chúng tôi cũng sẽ mô tả lý do tại sao chúng tôi không đề xuất những công cụ đó ngay hôm nay và lý do tại sao bạn nên xem xét một giải pháp tích hợp hơn, chẳng hạn như tùy chọn cuối cùng mà chúng tôi đề cập đến, Vai trò IAM dành cho Tài khoản Dịch vụ (IRSA). **kube2iam.**    kube2iam là một công cụ nguồn mở (OSS) hoạt động như một proxy giữa khối lượng công việc đang chạy và API siêu dữ liệu AWS EC2. Kiến trúc được thể hiện trong Hình 10-8.

kube2iam yêu cầu mọi nút trong cụm có thể đảm nhận một tập hợp con của tất cả các vai trò mà Pod có thể yêu cầu.  Mô hình bảo mật này có nghĩa là phạm vi truy cập được cung cấp nếu xảy ra đột phá vùng chứa là rất lớn.  Vì lý do này, chúng tôi khuyên bạn không nên sử dụng kube2iam. Chúng tôi đang thảo luận vấn đề này ở đây vì chúng tôi thường xuyên gặp vấn đề này trên thực tế và muốn đảm bảo rằng bạn nhận thức được những hạn chế của việc triển khai trước khi đi sâu vào.

![Hình](/img/p322-84.jpg)

*Hình 10-8. Kiến trúc và luồng dữ liệu kube2iam.*

kube2iam Pod chạy trên mọi nút thông qua DaemonSet. Mỗi Pod chèn một quy tắc iptables để nắm bắt lưu lượng truy cập đi tới API siêu dữ liệu và chuyển hướng nó đến phiên bản đang chạy của kube2iam trên nút đó.

Các nhóm muốn tương tác với API AWS phải chỉ định vai trò mà chúng muốn đảm nhận dưới dạng chú thích trong thông số kỹ thuật. Ví dụ: trong thông số Triển khai sau, bạn có thể thấy vai trò được chỉ định trong chú thích `iam.amazonaws.com/role`:

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 3
  template:
    metadata:
      annotations:
        iam.amazonaws.com/role: <role-arn>
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:1.9.1
        ports:
        - containerPort: 80
```

**kiam.**    Giống như kube2iam, kiam là một công cụ nguồn mở (OSS) hoạt động như một proxy cho API siêu dữ liệu AWS EC2, mặc dù kiến trúc của nó (và do đó, mô hình bảo mật của nó) khác biệt và được cải thiện đôi chút, như trong Hình 10-9. Mặc dù an toàn hơn kube2iam nhưng kiam cũng tiềm ẩn một lỗ hổng bảo mật nghiêm trọng.  Phần này mô tả cách giảm thiểu lỗ hổng, nhưng bạn vẫn nên thận trọng và hiểu rõ phương thức tấn công khi sử dụng kiam.

![Hình](/img/p323-85.jpg)

*Hình 10-9. kiến trúc kiam và luồng dữ liệu.*

kiam có cả thành phần máy chủ và đại lý.  Các tác nhân chạy dưới dạng DaemonSet trên mọi nút trong cụm. Thành phần máy chủ có thể (và nên) bị giới hạn ở các nút mặt phẳng điều khiển hoặc một tập hợp con các nút cụm. Tác nhân nắm bắt các yêu cầu API siêu dữ liệu EC2 và chuyển tiếp chúng đến các thành phần máy chủ để hoàn tất quá trình xác thực phù hợp với AWS. Chỉ các nút máy chủ yêu cầu quyền truy cập để đảm nhận vai trò AWS IAM (một lần nữa, tập hợp siêu bộ của tất cả các vai trò mà Pod có thể yêu cầu), như minh họa trong Hình 10-10.

![Hình](/img/p324-86.jpg)

*Hình 10-10. dòng chảy kiam.*

Trong mô hình này, cần có các biện pháp kiểm soát để đảm bảo rằng không có khối lượng công việc nào có thể chạy trên các nút máy chủ (và nhờ đó có được quyền truy cập API AWS không bị cản trở). Việc giả định vai trò đạt được (như kube2iam) bằng cách chú thích các Pod với vai trò mong muốn:

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 3
  template:
    metadata:
      annotations:
        iam.amazonaws.com/role: <role-arn>
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:1.9.1
```

```
        ports:
        - containerPort: 80
```

Mặc dù mô hình bảo mật tốt hơn kube2iam, nhưng kiam vẫn có một vectơ tấn công tiềm ẩn, theo đó nếu người dùng có thể lên lịch trực tiếp Pod trên một nút (bằng cách điền vào trường `nodeName` của nó, bỏ qua bộ lập lịch Kubernetes và bất kỳ người bảo vệ tiềm năng nào) thì họ sẽ có quyền truy cập không hạn chế vào API siêu dữ liệu EC2. Biện pháp giảm thiểu cho vấn đề này là chạy một webhook thay đổi hoặc xác thực việc nhập học để đảm bảo trường `nodeName` không được điền trước trong các yêu cầu tạo và cập nhật Pod đối với API Kubernetes.

kiam mang đến một câu chuyện thú vị về việc cho phép các Pod riêng lẻ truy cập API AWS bằng cách sử dụng mô hình mà người dùng AWS hiện tại đã quen thuộc (giả định vai trò). Đây là giải pháp khả thi trong nhiều trường hợp, miễn là biện pháp giảm thiểu trước đó được áp dụng trước khi sử dụng.

**Vai trò IAM dành cho Tài khoản Dịch vụ (IRSA).**    Kể từ cuối năm 2019, AWS đã cung cấp sự tích hợp riêng giữa Kubernetes và IAM được gọi là Vai trò IAM cho Tài khoản dịch vụ (IRSA). Ở cấp độ cao, IRSA mang lại trải nghiệm tương tự như kiam và kube2iam, trong đó người dùng có thể chú thích Pod của họ với vai trò AWS IAM mà họ muốn nó đảm nhận.  Tuy nhiên, việc triển khai rất khác, loại bỏ những lo ngại về bảo mật của các phương pháp trước đó.

AWS IAM hỗ trợ liên kết danh tính với nhà cung cấp OIDC bên thứ ba, trong trường hợp này là máy chủ API Kubernetes. Như bạn đã thấy với PSAT, Kubernetes có khả năng tạo và ký các mã thông báo có thời gian tồn tại ngắn trên cơ sở mỗi Pod.

AWS IRSA kết hợp các tính năng này với nhà cung cấp thông tin xác thực bổ sung trong SDK của họ gọi `sts:AssumeRoleWithWebIdentity`, vượt qua PSAT. PSAT và vai trò mong muốn cần được đưa vào dưới dạng các biến môi trường trong Pod (có một webhook sẽ tự động thực hiện việc này dựa trên `serviceAccountName` mong muốn):

```
apiVersion: apps/v1
kind: Pod
metadata:
  name: myapp
spec:
  serviceAccountName: my-serviceaccount
  containers:
  - name: myapp
    image: myapp:1.2
    env:
    - name: AWS_ROLE_ARN
      value: "arn:aws:iam::123456789012:role/\
        eksctl-irptest-addon-iamsa-default-my-\
        serviceaccount-Role1-UCGG6NDYZ3UE"
    - name: AWS_WEB_IDENTITY_TOKEN_FILE
```

```
      value: /var/run/secrets/eks.amazonaws.com/serviceaccount/token
    volumeMounts:
    - mountPath: /var/run/secrets/eks.amazonaws.com/serviceaccount
        name: aws-iam-token
        readOnly: true
  volumes:
  - name: aws-iam-token
    projected:
      defaultMode: 420
      sources:
      - serviceAccountToken:
          audience: sts.amazonaws.com
          expirationSeconds: 86400
          path: token
```

Kubernetes về cơ bản không hiển thị điểm cuối OIDC `.well-known`, do đó, cần phải thực hiện thêm một số công việc để định cấu hình điểm cuối này tại một vị trí công cộng (nhóm S3 tĩnh) để AWS IAM có thể xác minh mã thông báo bằng khóa ký Tài khoản dịch vụ công cộng của Kubernetes.

Sau khi được xác minh, AWS IAM sẽ phản hồi yêu cầu của ứng dụng, trao đổi PSAT lấy thông tin xác thực vai trò IAM mong muốn như trong Hình 10-11.

![Hình](/img/p326-87.jpg)

*Hình 10-11. Vai trò IAM đối với Tài khoản dịch vụ.*

Mặc dù quá trình thiết lập IRSA hơi phức tạp nhưng nó sở hữu mô hình bảo mật tốt nhất trong tất cả các phương pháp tiếp cận giả định Vai trò Pod IAM.

IRSA là một lựa chọn phù hợp cho các tổ chức đã tận dụng các dịch vụ AWS vì IRSA sử dụng các mẫu và nguyên tắc quen thuộc với các hoạt động và nhóm phát triển của bạn.  Mô hình được sử dụng (ánh xạ Tài khoản dịch vụ tới các vai trò IAM) cũng là một mô hình dễ hiểu với mô hình bảo mật mạnh mẽ.

Nhược điểm chính là IRSA có thể hơi phức tạp trong việc triển khai và cấu hình nếu bạn không sử dụng Amazon Elastic Kubernetes Service (EKS). Tuy nhiên, những bổ sung gần đây cho chính Kubernetes sẽ giảm bớt một số thách thức kỹ thuật ở đây, chẳng hạn như việc tiết lộ chính Kubernetes là nhà cung cấp OIDC.

Như chúng ta đã thấy trong phần này, việc dàn xếp danh tính thông qua một nền tảng chung (trong trường hợp này là AWS) có nhiều điểm mạnh. Trong phần tiếp theo, chúng ta sẽ đi sâu vào công cụ nhằm triển khai cùng một mô hình này nhưng có khả năng mở rộng *nhiều* nền tảng cơ bản. Điều này mang lại khả năng kiểm soát hệ thống nhận dạng tập trung với tính linh hoạt khi chạy nó cho mọi khối lượng công việc trên bất kỳ đám mây hoặc nền tảng nào.

**Nhận dạng đa nền tảng với SPIFFE và SPIRE** Khung nhận dạng sản xuất an toàn cho mọi người (SPIFFE) là một tiêu chuẩn chỉ định cú pháp nhận dạng (Tài liệu nhận dạng có thể xác minh SPIFFE, SVID) có thể tận dụng các định dạng mật mã hiện có như x509 và JWT.  Nó cũng chỉ định một số API để cung cấp và sử dụng các danh tính này. ID SPIFFE có dạng `spiffe://trust-domain/hierarchical/workload`, trong đó tất cả các phần sau `spiffe://` là các mã định danh chuỗi tùy ý có thể được sử dụng theo nhiều cách (mặc dù việc tạo một số loại phân cấp là phổ biến nhất).

Môi trường thời gian chạy SPIFFE (SPIRE) là triển khai tham chiếu của SPIFFE và có một số SDK cũng như tích hợp để cho phép các ứng dụng sử dụng (cả cung cấp và tiêu thụ) SVID.

Phần này sẽ giả định việc sử dụng SPIFFE và SPIRE cùng nhau trừ khi có ghi chú khác.

**Kiến trúc và khái niệm.**    SPIRE chạy một thành phần máy chủ đóng vai trò là cơ quan ký nhận danh tính và duy trì sổ đăng ký tất cả danh tính khối lượng công việc cũng như các điều kiện cần thiết để cấp tài liệu nhận dạng.

Tác nhân SPIRE chạy trên mọi nút dưới dạng DaemonSet nơi chúng hiển thị API cho khối lượng công việc để yêu cầu danh tính thông qua ổ cắm Unix.  Tác nhân cũng được cấu hình với quyền truy cập chỉ đọc vào kubelet để xác định siêu dữ liệu về các Pod trên nút. Kiến trúc SPIRE được thể hiện trong Hình 10-12.

![Hình](/img/p328-88.jpg)

*Hình 10-12. Kiến trúc SPIRE. Được sao chép từ tài liệu SPIRE chính thức.*

Khi các đại lý trực tuyến, họ xác minh và đăng ký chính họ với máy chủ bằng một quy trình gọi là *chứng thực nút* (như trong Hình 10-13). Quá trình này sử dụng bối cảnh môi trường (ví dụ: API siêu dữ liệu AWS EC2 hoặc PSAT Kubernetes) để xác định một nút và gán cho nút đó một ID SPIFFE. Sau đó, máy chủ sẽ cấp cho nút một danh tính dưới dạng SVID x509. Sau đây là một ví dụ đăng ký cho một nút:

```
/opt/spire/bin/spire-server entry create \
  -spiffeID spiffe://production-trust-domain/nodes \
  -selector k8s_psat:cluster:production-cluster \
  -selector k8s_psat:agent_ns:spire \
  -selector k8s_psat:agent_sa:spire-agent \
  -node
```

Điều này yêu cầu máy chủ SPIRE gán ID SPIFFE `spiffe://production-trust-` `domain/nodes` cho bất kỳ nút nào mà Pod tác nhân đáp ứng các bộ chọn được chỉ định; trong trường hợp này, chúng tôi đang chọn thời điểm Pod đang chạy trong Không gian tên SPIRE trên `production-cluster` trong tài khoản Dịch vụ `spire-agent` (được xác minh qua PSAT).

![Hình](/img/p328-89.jpg)

*Hình 10-13. Chứng thực nút. Được sao chép từ tài liệu SPIRE chính thức.*

Khi khối lượng công việc trực tuyến, chúng gọi API khối lượng công việc nút cục bộ để yêu cầu SVID.  Tác nhân SPIRE sử dụng thông tin có sẵn trên nền tảng (từ kernel, kubelet, v.v.) để xác định các thuộc tính của khối lượng công việc gọi. Quá trình này được gọi là  *chứng thực khối lượng công việc* (như minh họa trong Hình 10-14).  Sau đó, máy chủ SPIRE khớp các thuộc tính với các nhận dạng khối lượng công việc đã biết dựa trên bộ chọn của chúng và trả về SVID cho khối lượng công việc (thông qua tác nhân) có thể được sử dụng để xác thực đối với các hệ thống khác:

```
/opt/spire/bin/spire-server entry create \
  -spiffeID spiffe://production-trust-domain/service-a \
  -parentID spiffe://production-trust-domain/nodes \
  -selector k8s:ns:default \
  -selector k8s:sa:service-a \
  -selector k8s:pod-label:app:frontend \
  -selector k8s:container-image:docker.io/johnharris85/service-a:v0.0.1
```

Điều này yêu cầu máy chủ SPIRE gán ID SPIFFE `spiffe://production-trust-` `domain/service-a` cho bất kỳ khối lượng công việc nào:

- Đang chạy trên nút có ID `spiffe://production-trust-domain/nodes`.
- Đang chạy trong Không gian tên `default`.
- Đang chạy trong Tài khoản dịch vụ `service-a`.
- Có nhãn Pod `app: frontend`.
- Được xây dựng bằng hình ảnh `docker.io/johnharris85/service-a:v0.0.1`.

![Hình](/img/p329-90.jpg)

*Hình 10-14. Chứng thực khối lượng công việc. Được sao chép từ tài liệu SPIRE chính thức.*

Lưu ý rằng plug-in chứng thực khối lượng công việc có thể truy vấn kubelet (để khám phá thông tin khối lượng công việc) bằng Tài khoản dịch vụ của nó.  Sau đó, kubelet sử dụng API `TokenReview` để xác thực mã thông báo mang. Điều này yêu cầu khả năng tiếp cận với máy chủ API Kubernetes. Do đó, thời gian ngừng hoạt động của máy chủ API có thể làm gián đoạn quá trình chứng thực khối lượng công việc.

Cờ kubelet `--authentication-token-webhook-cache-ttl` kiểm soát thời gian kubelet lưu vào bộ nhớ đệm các phản hồi TokenReview và có thể giúp giảm thiểu vấn đề này. Tuy nhiên, giá trị TTL bộ đệm lớn không được khuyến nghị vì điều đó có thể ảnh hưởng đến việc thu hồi quyền. Xem tài liệu chứng thực khối lượng công việc SPIRE để biết thêm chi tiết. Các mẫu được mô tả trong phần này có những lợi thế đáng kể khi cố gắng xây dựng một hệ thống nhận dạng mạnh mẽ cho khối lượng công việc của bạn, cả trong và ngoài Kubernetes. Đặc tả SPIFFE tận dụng các tiêu chuẩn mật mã được hiểu rõ và hỗ trợ rộng rãi trong x509 và JWT, đồng thời việc triển khai SPIRE cũng hỗ trợ nhiều phương pháp tích hợp ứng dụng khác nhau.  Một thuộc tính quan trọng khác là khả năng xác định phạm vi nhận dạng ở mức rất chi tiết bằng cách kết hợp mã thông báo tài khoản dịch vụ dự kiến với bộ chọn riêng để xác định các Pod riêng lẻ. Điều này có thể đặc biệt hữu ích trong các trường hợp có thùng chứa sidecar trong Pod và mỗi thùng chứa cần có mức độ truy cập khác nhau.

Không thể phủ nhận rằng cách tiếp cận này sử dụng nhiều lao động nhất và đòi hỏi chuyên môn về công cụ cũng như nỗ lực để duy trì một thành phần khác trong môi trường. Cũng có thể có công việc cần thiết để đăng ký từng khối lượng công việc, mặc dù việc này có thể được tự động hóa (và công việc đã được tiến hành trong cộng đồng xung quanh khu vực đăng ký khối lượng công việc tự động).

SPIFFE/SPIRE có một số điểm tích hợp với các ứng dụng khối lượng công việc. Điểm tích hợp nào phù hợp sẽ phụ thuộc vào mức độ kết nối mong muốn với nền tảng và mức độ kiểm soát của người dùng đối với môi trường.

**Truy cập ứng dụng trực tiếp.**    SPIRE cung cấp SDK cho Go, C và Java để các ứng dụng tích hợp trực tiếp với API khối lượng công việc SPIFFE. Chúng bao bọc các thư viện HTTP hiện có nhưng cung cấp hỗ trợ riêng để lấy và xác minh danh tính.  Sau đây là một ví dụ trong Go gọi Dịch vụ Kubernetes `service-b` và mong đợi một ID SPIFFE cụ thể sẽ được hiển thị (thông qua SVID x509):

```
err := os.Setenv("SPIFFE_ENDPOINT_SOCKET",
  "unix:///run/spire/sockets/agent.sock")
conn, err := spiffe.DialTLS(ctx, "tcp", "service-b",
  spiffe.ExpectPeer("spiffe://production-trust-domain/service-b"))
if err != nil {
  log.Fatalf("Unable to create TLS connection: %v", err)
}
```

Tác nhân SPIRE cũng hiển thị API gRPC cho những người dùng muốn tích hợp chặt chẽ hơn với nền tảng nhưng đang làm việc bằng ngôn ngữ không có sẵn SDK.

Tích hợp trực tiếp (như được mô tả trong tiểu mục này) *không* là phương pháp được khuyến nghị cho các ứng dụng của người dùng cuối vì những lý do sau:

- Nó kết hợp chặt chẽ ứng dụng với nền tảng/việc triển khai.
- Nó yêu cầu gắn ổ cắm Unix của tác nhân SPIRE vào Pod.
- Nó không dễ dàng mở rộng.

Lĩnh vực chính mà việc sử dụng trực tiếp các thư viện này là phù hợp là nếu xây dựng một số công cụ nền tảng trung gian bao bọc hoặc mở rộng một số chức năng hiện có của bộ công cụ.

**Proxy xe phụ.**    SPIRE vốn hỗ trợ API Envoy SDS để xuất bản các chứng chỉ để proxy Envoy sử dụng. Sau đó, Envoy có thể sử dụng chứng chỉ SVID x509 để thiết lập kết nối TLS với các Dịch vụ khác và sử dụng gói tin cậy để xác minh các kết nối đến. Envoy cũng hỗ trợ xác minh rằng chỉ những ID SPIFFE cụ thể (được mã hóa thành SVID) mới có thể kết nối. Có hai phương pháp để thực hiện xác minh này:

- Bằng cách chỉ định danh sách các giá trị `verify_subject_alt_name` trong cấu hình Envoy.
- Bằng cách sử dụng API ủy quyền bên ngoài của Envoy để ủy quyền các quyết định tiếp nhận cho hệ thống bên ngoài (ví dụ: Tác nhân chính sách mở). Sau đây là ví dụ về chính sách Rego để đạt được điều này:

```
package envoy.authz
```

```
import input.attributes.request.http as http_request
import input.attributes.source.address as source_address
```

```
default allow = false
```

```
allow {
    http_request.path == "/api"
    http_request.method == "GET"
    svc_spiffe_id == "spiffe://production-trust-domain/frontend"
}
```

```
svc_spiffe_id = client_id {
    [_, _, uri_type_san] := split(
      http_request.headers["x-forwarded-client-cert"], ";")
    [_, client_id] := split(uri_type_san, "=")
}
```

Trong ví dụ này, Envoy xác minh chứng chỉ TLS của yêu cầu dựa trên gói tin cậy SPIRE, sau đó ủy quyền cho Tác nhân chính sách mở (OPA).  Chính sách Rego kiểm tra SVID và cho phép yêu cầu nếu ID SPIFFE khớp với `spiffe://` `production-trust-domain/frontend`.  Kiến trúc của luồng này được thể hiện trong Hình 10-15.

Cách tiếp cận này chèn OPA vào đường dẫn yêu cầu quan trọng, do đó cần cân nhắc điều đó khi thiết kế luồng/kiến trúc.

![Hình](/img/p332-91.jpg)

*Hình 10-15. SPIRE với Sứ giả.*

**Lưới dịch vụ (Istio).**    CA của Istio tạo SVID cho tất cả Tài khoản dịch vụ, mã hóa ID SPIFFE theo định dạng `spiffe://cluster.local/ns/<namespace>/sa/<ser` `vice_account>`.  Do đó, các Dịch vụ trong lưới Istio có thể tận dụng các điểm cuối nhận biết SPIFFE.

Trong khi các lưới dịch vụ nằm ngoài phạm vi của chương này, nhiều nỗ lực nhằm giải quyết vấn đề nhận dạng và xác thực. Hầu hết những nỗ lực này bao gồm hoặc xây dựng dựa trên các phương pháp và công cụ được trình bày chi tiết trong chương này.

**Các phương pháp tích hợp ứng dụng khác.**    Ngoài các phương pháp chính vừa được thảo luận, SPIRE còn hỗ trợ các phương pháp sau:

- Kéo SVID và gói tin cậy trực tiếp vào hệ thống tệp, cho phép ứng dụng phát hiện các thay đổi và tải lại.  Mặc dù điều này cho phép các ứng dụng có phần bất khả tri đối với SPIRE, nhưng nó cũng mở ra một vectơ tấn công khiến các chứng chỉ bị đánh cắp khỏi hệ thống tệp.
- Mô-đun Nginx cho phép truyền phát chứng chỉ từ SPIRE (tương tự như tích hợp Envoy được mô tả trước đó).  Có các mô-đun tùy chỉnh cho Nginx cho phép người dùng chỉ định ID SPIFFE được phép kết nối với máy chủ.

**Tích hợp với kho lưu trữ bí mật (Vault).**    SPIRE có thể được sử dụng để giải quyết vấn đề giới thiệu an toàn khi ứng dụng cần lấy một số tài liệu bí mật được chia sẻ từ HashiCorp Vault. Vault có thể được cấu hình để xác thực các máy khách sử dụng liên kết OIDC với máy chủ SPIRE với tư cách là nhà cung cấp OIDC.

Các vai trò trong Vault có thể được liên kết với các chủ thể cụ thể (ID SPIFFE) để khi khối lượng công việc yêu cầu JWT SVID từ SPIRE, điều đó hợp lệ để có được vai trò và do đó thông tin xác thực của người truy cập vào Vault.

**Tích hợp với AWS.**    SPIRE cũng có thể được sử dụng để thiết lập danh tính và xác thực cho các dịch vụ AWS. Quá trình này sử dụng cùng một ý tưởng liên kết OIDC trong các phần AWS IRSA và Vault. Khối lượng công việc yêu cầu SVID JWT, sau đó được AWS xác minh bằng cách xác thực dựa trên nhà cung cấp OIDC liên kết (máy chủ SPIRE). Nhược điểm của phương pháp này là SPIRE phải được AWS truy cập công khai để khám phá tài liệu Bộ khóa web JSON (JWKS) cần thiết để xác thực JWT.

## Tóm tắt

Trong chương này, chúng ta đã đi sâu vào các mô hình và công cụ mà chúng ta đã thấy và triển khai thành công trong lĩnh vực này.

Bản sắc là một chủ đề nhiều lớp và cách tiếp cận của bạn sẽ phát triển theo thời gian khi bạn cảm thấy thoải mái hơn với sự phức tạp của các mẫu khác nhau và mức độ phù hợp với yêu cầu của từng tổ chức riêng lẻ.  Thông thường, về mặt nhận dạng người dùng, bạn sẽ có một số loại SSO của bên thứ ba, nhưng việc tích hợp trực tiếp tính năng này vào Kubernetes thông qua OIDC có vẻ không cần thiết. Trong những tình huống này, chúng tôi đã thấy Kubernetes nằm  *bên ngoài* chiến lược nhận dạng chính của tổ chức.  Tùy thuộc vào yêu cầu, điều này có thể ổn, nhưng việc tích hợp trực tiếp sẽ mang lại khả năng hiển thị và kiểm soát tốt hơn đối với các môi trường, đặc biệt là những môi trường có nhiều cụm. Về phía khối lượng công việc/ứng dụng, chúng tôi thường gặp phải trường hợp này được coi là giải pháp sau (ngoài Tài khoản dịch vụ mặc định).  Một lần nữa, tùy thuộc vào yêu cầu nội bộ, điều này có thể ổn. Điều chắc chắn là việc triển khai một giải pháp mạnh mẽ để nhận dạng khối lượng công việc cả trong cụm và đa nền tảng sẽ gây ra (trong một số trường hợp) độ phức tạp đáng kể và đòi hỏi kiến thức sâu hơn về công cụ bên ngoài.  Tuy nhiên, khi các tổ chức đạt đến mức độ trưởng thành với Kubernetes, chúng tôi cho rằng việc triển khai các mẫu được mô tả trong chương này có thể làm tăng đáng kể tình trạng bảo mật cho môi trường Kubernetes của bạn và cung cấp thêm các lớp bảo vệ chuyên sâu nếu xảy ra vi phạm.

