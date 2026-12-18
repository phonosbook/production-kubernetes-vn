---
title: "CHAPTER 7 Quản lý bí mật"
---

# CHAPTER 7 Quản lý bí mật

Trong bất kỳ ngăn xếp ứng dụng nào, chúng ta gần như chắc chắn sẽ gặp phải dữ liệu bí mật. Đây là dữ liệu mà các ứng dụng muốn giữ bí mật. Thông thường, chúng tôi liên kết bí mật với thông tin xác thực.  Thông thường, những thông tin xác thực này được sử dụng để truy cập các hệ thống bên trong hoặc bên ngoài cụm, chẳng hạn như cơ sở dữ liệu hoặc hàng đợi tin nhắn. Chúng tôi cũng gặp phải dữ liệu bí mật khi sử dụng khóa riêng tư. Điều này có thể hỗ trợ khả năng ứng dụng của chúng tôi thực hiện TLS chung với các ứng dụng khác. Những loại mối quan tâm này được đề cập trong Chương 11. Sự tồn tại của bí mật mang lại nhiều mối quan tâm về mặt hoạt động cần xem xét, chẳng hạn như:

*Chính sách luân chuyển bí mật* Một bí mật được phép giữ lại bao lâu trước khi nó phải được thay đổi?

*Chính sách xoay vòng khóa (mã hóa)*

Giả sử dữ liệu bí mật được mã hóa ở lớp ứng dụng trước khi được lưu vào đĩa, thì khóa mã hóa được phép tồn tại trong bao lâu trước khi phải xoay nó?

*Chính sách lưu trữ bí mật* Những yêu cầu nào phải được đáp ứng để lưu trữ dữ liệu bí mật? Bạn có cần lưu giữ bí mật cho phần cứng bị cô lập không? Bạn có cần giải pháp quản lý bí mật của mình để tích hợp với mô-đun bảo mật phần cứng (HSM) không?

*Kế hoạch khắc phục* Nếu (các) khóa bí mật hoặc (các) khóa mã hóa bị xâm phạm, bạn dự định khắc phục như thế nào? Kế hoạch hoặc tự động hóa của bạn có thể được chạy mà không ảnh hưởng đến các ứng dụng không? Điểm khởi đầu tốt là xác định lớp nào sẽ cung cấp tính năng quản lý bí mật cho ứng dụng của bạn.  Một số tổ chức chọn không giải quyết vấn đề này ở cấp độ nền tảng và thay vào đó mong muốn các nhóm ứng dụng đưa bí mật vào ứng dụng của họ một cách linh hoạt. Ví dụ: nếu một tổ chức đang chạy hệ thống quản lý bí mật như Vault, thì các ứng dụng có thể giao tiếp trực tiếp với API để xác thực và truy xuất các bí mật.

Các khung ứng dụng thậm chí có thể cung cấp các thư viện để giao tiếp trực tiếp với các hệ thống này. Ví dụ: Spring cung cấp dự án spring-vault để xác thực Vault, truy xuất các bí mật và đưa trực tiếp các giá trị của chúng vào các lớp Java.  Mặc dù có thể thực hiện ở lớp ứng dụng nhưng nhiều nhóm nền tảng mong muốn cung cấp các khả năng bí mật cấp doanh nghiệp dưới dạng dịch vụ nền tảng, có lẽ theo cách mà các nhà phát triển ứng dụng không cần phải quan tâm đến việc bí mật đến đó bằng cách nào hoặc nhà cung cấp bên ngoài nào (ví dụ: Vault) đang được sử dụng ngầm.

Trong chương này, chúng ta sẽ đi sâu vào cách suy nghĩ về dữ liệu bí mật trong Kubernetes. Chúng ta sẽ bắt đầu ở các lớp cấp thấp hơn mà Kubernetes chạy trên đó và làm việc với các API mà Kubernetes cung cấp để cung cấp dữ liệu bí mật cho khối lượng công việc.  Giống như nhiều chủ đề trong cuốn sách này, bạn sẽ thấy những cân nhắc và đề xuất này tồn tại trên một phạm vi khác nhau—một đầu của quang phổ bao gồm mức độ an toàn mà bạn sẵn sàng đạt được liên quan đến nỗ lực kỹ thuật và khả năng chấp nhận rủi ro, còn đầu kia tập trung vào mức độ trừu tượng mà bạn muốn cung cấp cho các nhà phát triển sử dụng nền tảng này.

### Phòng thủ theo chiều sâu

Việc bảo vệ dữ liệu bí mật của chúng ta chủ yếu phụ thuộc vào độ sâu mà chúng ta sẵn sàng thực hiện để đảm bảo an toàn cho dữ liệu đó. Dù chúng tôi muốn nói rằng chúng tôi luôn chọn những lựa chọn an toàn nhất, nhưng thực tế là chúng tôi đưa ra những quyết định hợp lý giúp chúng tôi “đủ an toàn” và lý tưởng nhất là củng cố chúng theo thời gian. Điều này đi kèm với rủi ro và nợ kỹ thuật vốn là điều cốt yếu đối với công việc của chúng tôi. Tuy nhiên, không thể phủ nhận rằng việc đánh giá sai về thế nào là “đủ an toàn” có thể nhanh chóng khiến chúng ta nổi tiếng và không theo chiều hướng tốt. Trong các phần sau, chúng ta sẽ xem xét các lớp bảo mật này và nêu ra một số điểm quan trọng nhất.

Phòng thủ có thể bắt đầu theo đúng nghĩa đen ở lớp vật lý. Một ví dụ điển hình là Google. Nó có nhiều sách trắng và thậm chí cả một video trên YouTube mô tả cách tiếp cận của nó đối với bảo mật trung tâm dữ liệu.  Điều này bao gồm máy dò kim loại, rào chắn xe có khả năng dừng xe bán tải và một số lớp bảo mật của tòa nhà chỉ để vào trung tâm dữ liệu. Sự chú ý đến từng chi tiết này vượt ra ngoài những gì đang tồn tại và được lưu trữ. Khi các ổ đĩa không còn hoạt động, Google đã ủy quyền cho nhân viên loại bỏ dữ liệu và sau đó có khả năng nghiền nát các ổ đĩa đó. Mặc dù chủ đề về bảo mật vật lý rất thú vị nhưng cuốn sách này sẽ không đi sâu vào vấn đề bảo mật vật lý cho trung tâm dữ liệu của bạn, nhưng các bước mà nhà cung cấp đám mây thực hiện để đảm bảo tính bảo mật cho phần cứng của họ thật đáng kinh ngạc và đó mới chỉ là bước khởi đầu.

Giả sử một người bằng cách nào đó đã có được quyền truy cập vào một đĩa trước khi nó bị xóa hoặc bị hỏng.  Hầu hết các nhà cung cấp đám mây và trung tâm dữ liệu đều bảo mật ổ đĩa vật lý của họ bằng cách đảm bảo ổ đĩa được mã hóa ở trạng thái nghỉ. Nhà cung cấp có thể thực hiện việc này bằng khóa mã hóa của riêng họ và/hoặc họ cho phép khách hàng cung cấp khóa riêng của họ, điều này khiến nhà cung cấp gần như không thể truy cập vào dữ liệu chưa được mã hóa của bạn. Đây là một ví dụ hoàn hảo về phòng thủ có chiều sâu. Chúng tôi được bảo vệ từ quan điểm vật lý, nội bộ trung tâm dữ liệu và chúng tôi mở rộng điều đó sang mã hóa dữ liệu trên chính các đĩa vật lý, ngăn chặn các cơ hội tiếp theo cho các tác nhân xấu trong nội bộ làm bất cứ điều gì với dữ liệu của người dùng.

## Mã hóa ổ đĩa

Chúng ta hãy xem xét kỹ hơn về miền mã hóa ổ đĩa.  Có một số cách để mã hóa đĩa. Một phương pháp phổ biến trong Linux để mã hóa toàn khối là tận dụng Hệ thống khóa hợp nhất Linux (LUKS).  LUKS hoạt động cùng với hệ thống con mã hóa dm-crypt, hệ thống này đã có sẵn trong nhân Linux kể từ phiên bản 2.6. Đối với các hệ thống lưu trữ chuyên dụng như vSAN, ceph hoặc Gluster, mỗi hệ thống đều cung cấp một hoặc nhiều phương tiện để cung cấp mã hóa khi lưu trữ. Trong các nhà cung cấp đám mây, hành vi mã hóa mặc định có thể khác nhau. Đối với AWS, bạn nên khám phá tài liệu của nó để kích hoạt tính năng mã hóa cho Elastic Block Storage. AWS cung cấp khả năng kích hoạt mã hóa theo mặc định mà chúng tôi khuyên dùng như một cài đặt thực tiễn tốt nhất.  Mặt khác, Google Cloud thực hiện mã hóa ở chế độ nghỉ như chế độ mặc định. Tương tự như AWS, nó có thể được cấu hình bằng Dịch vụ quản lý khóa (KMS), cho phép bạn tùy chỉnh hành vi mã hóa, chẳng hạn như cung cấp khóa mã hóa của riêng bạn. Bất kể bạn có tin tưởng hay không đối với nhà cung cấp đám mây hoặc nhà điều hành trung tâm dữ liệu của mình, chúng tôi thực sự khuyên bạn nên mã hóa trạng thái lưu trữ làm phương pháp mặc định của mình. Mã hóa ở trạng thái lưu trữ về cơ bản có nghĩa là dữ liệu được  *lưu trữ* được mã hóa. Điều này không chỉ tốt cho việc giảm thiểu các vectơ tấn công mà còn cung cấp một số biện pháp bảo vệ khỏi những sai lầm có thể xảy ra. Ví dụ, thế giới máy ảo đã khiến việc tạo ảnh chụp nhanh của máy chủ trở nên đơn giản hơn. Ảnh chụp nhanh cuối cùng giống như bất kỳ tệp nào khác, dữ liệu quá dễ vô tình bị lộ ra mạng nội bộ hoặc bên ngoài. Với tinh thần bảo vệ theo chiều sâu, chúng ta nên tự bảo vệ mình trước tình huống này, trong đó, nếu chúng ta chọn sai nút thông qua giao diện người dùng hoặc trường trong API, dữ liệu bị rò rỉ sẽ vô dụng đối với những người không có quyền truy cập khóa riêng.  Hình 7-1 hiển thị giao diện người dùng về mức độ dễ dàng chuyển đổi các quyền này.

![Hình](/img/p211-60.jpg)

*Hình 7-1. Cài đặt quyền trên ảnh chụp nhanh AWS, vì cảnh báo cho biết "công* *khai" sẽ cấp cho người khác quyền truy cập để tạo một ổ đĩa từ ảnh chụp nhanh* *này và có khả năng truy cập vào dữ liệu.*

**Defense in Depth** **|** **189**

## An ninh vận tải

Với sự hiểu biết tốt hơn về dữ liệu được mã hóa ở trạng thái nghỉ, còn dữ liệu đang hoạt động thì sao? Chưa khám phá kiến trúc bí mật Kubernetes, chúng ta hãy xem xét các đường dẫn mà một bí mật có thể đi khi được vận chuyển giữa các dịch vụ.  Hình 7-2 cho thấy một số điểm tương tác của bí mật.  Các mũi tên biểu thị bí mật di chuyển qua mạng giữa các máy chủ.

![Hình](/img/p212-61.jpg)

*Hình 7-2. Sơ đồ thể hiện các điểm mà bí mật có thể được truyền qua dây.*

Hình minh họa cho thấy dữ liệu bí mật di chuyển qua mạng để đến các máy chủ khác nhau. Cho dù chiến lược mã hóa ở trạng thái nghỉ của chúng tôi mạnh đến mức nào, nếu bất kỳ điểm tương tác nào không giao tiếp qua TLS, thì dữ liệu bí mật của chúng tôi đã bị lộ. Như đã thấy trong Hình 7-2, điều này bao gồm tương tác giữa con người với hệ thống, kubectl và tương tác giữa hệ thống với hệ thống, kubelet với máy chủ API. Tóm lại, các hoạt động liên lạc quan trọng với máy chủ API và etcd chỉ diễn ra qua TLS.  Chúng ta sẽ không dành nhiều thời gian để thảo luận về nhu cầu này vì đây là mặc định cho hầu hết mọi chế độ cài đặt hoặc khởi động cụm Kubernetes. Thông thường, cấu hình duy nhất bạn có thể muốn thực hiện là cung cấp Cơ quan cấp chứng chỉ (CA) để tạo chứng chỉ.  Tuy nhiên, hãy nhớ rằng các chứng chỉ này là nội bộ của các thành phần hệ thống Kubernetes.  Với suy nghĩ này, bạn có thể không cần ghi đè CA mặc định mà Kubernetes sẽ tạo. **Mã hóa ứng dụng** Mã hóa ứng dụng là mã hóa chúng tôi thực hiện trong các thành phần hệ thống hoặc khối lượng công việc chạy trong Kubernetes.  Mã hóa ứng dụng có thể có nhiều lớp. Ví dụ: một khối lượng công việc trong Kubernetes có thể mã hóa dữ liệu trước khi lưu trữ dữ liệu đó vào Kubernetes, sau đó có thể mã hóa dữ liệu đó và sau đó lưu dữ liệu đó vào etcd, nơi dữ liệu sẽ được mã hóa ở cấp hệ thống tệp.  Hai điểm mã hóa đầu tiên được coi là “cấp ứng dụng”. Đó là rất nhiều mã hóa!

Mặc dù không phải lúc nào chúng ta cũng có quá trình mã hóa hoặc giải mã diễn ra ở nhiều cấp độ như vậy, nhưng có điều gì đó cần nói về việc dữ liệu được mã hóa ít nhất một lần ở cấp độ ứng dụng.  Hãy xem xét những gì chúng ta đã nói đến cho đến nay: mã hóa qua TLS và mã hóa ở trạng thái lưu trữ. Nếu dừng lại ở đó, chúng ta sẽ có một khởi đầu tốt đẹp. Khi dữ liệu bí mật đang được truyền đi, nó sẽ được mã hóa và cũng sẽ được mã hóa trên đĩa vật lý. Nhưng còn trên hệ thống đang chạy thì sao? Mặc dù các bit được lưu trong đĩa có thể được mã hóa, nhưng nếu người dùng có quyền truy cập vào hệ thống thì họ có thể đọc được dữ liệu! Hãy xem xét máy tính để bàn được mã hóa của bạn, nơi bạn có thể lưu giữ thông tin xác thực nhạy cảm trong một tệp dotfile (tất cả chúng ta đều đã làm điều đó). Nếu tôi đánh cắp máy tính của bạn và cố gắng truy cập dữ liệu này bằng cách trượt ổ đĩa, tôi sẽ không thể lấy được thông tin mà tôi đang tìm kiếm. Tuy nhiên, nếu tôi khởi động thành công máy tính của bạn *và đăng nhập với tư cách bạn* thì bây giờ tôi có toàn quyền truy cập vào dữ liệu này.

Mã hóa ứng dụng là hành động mã hóa dữ liệu đó bằng khóa ở cấp độ không gian người dùng. Trong ví dụ về máy tính này, tôi có thể sử dụng khóa gpg được bảo vệ bằng mật khẩu (mạnh) để mã hóa tệp dotfile đó, yêu cầu người dùng của tôi giải mã nó trước khi có thể sử dụng nó. Việc viết một tập lệnh đơn giản có thể tự động hóa quy trình này và bạn sẽ bắt đầu cuộc đua với mô hình bảo mật *sâu hơn* rất nhiều.  Khi kẻ tấn công đăng nhập với tư cách là bạn, ngay cả khóa giải mã cũng vô dụng vì nếu không có mật khẩu thì nó chỉ là những bit vô dụng. Việc xem xét tương tự cũng áp dụng cho Kubernetes.  Trong tương lai, chúng tôi sẽ giả sử có hai thứ được thiết lập trong cụm của bạn:

- Mã hóa ở trạng thái lưu trữ được kích hoạt trong hệ thống tệp và/hoặc hệ thống lưu trữ được Kubernetes sử dụng.
- TLS được kích hoạt cho tất cả các thành phần Kubernetes và v.v.

Với điều này, hãy bắt đầu khám phá mã hóa ở cấp ứng dụng Kubernetes.

## API bí mật Kubernetes

Kubernetes Secret API là một trong những API được sử dụng nhiều nhất trong Kubernetes. Mặc dù có nhiều cách để chúng ta điền các đối tượng Bí mật nhưng API cung cấp một phương tiện nhất quán để khối lượng công việc tương tác với dữ liệu bí mật. Các đối tượng bí mật rất giống với ConfigMaps. Chúng cũng có cơ chế tương tự về cách khối lượng công việc có thể tiêu thụ các đối tượng, thông qua các biến môi trường hoặc dữ liệu ổ đĩa.  Hãy xem xét đối tượng Bí mật sau:

```
apiVersion: v1
kind: Secret
metadata:
  name: mysecret
type: Opaque
data:
  dbuser: aGVwdGlvCg==
  dbkey: YmVhcmNhbm9lCg==
```

Trong trường `data`, `dbuser` và `dbkey` được mã hóa base64. Tất cả dữ liệu bí mật của Kubernetes đều có. Nếu bạn muốn gửi dữ liệu chuỗi không được mã hóa đến máy chủ API, bạn có thể sử dụng trường `stringData` như sau:

```
apiVersion: v1
kind: Secret
metadata:
  name: mysecret
type: Opaque
stringData:
  dbuser: heptio
  dbkey: bearcanoe
```

Khi được áp dụng, `stringData` sẽ được mã hóa tại máy chủ API và áp dụng cho etcd. Một quan niệm sai lầm phổ biến là Kubernetes đang mã hóa dữ liệu này như một biện pháp bảo mật. Đây không phải là trường hợp. Dữ liệu bí mật có thể chứa đủ loại ký tự lạ hoặc dữ liệu nhị phân. Để đảm bảo nó được lưu trữ chính xác, nó được mã hóa base64. Theo mặc định, cơ chế chính để đảm bảo Bí mật không bị xâm phạm là RBAC.  Hiểu được ý nghĩa của các động từ RBAC khi chúng liên quan đến Bí mật là rất quan trọng để ngăn chặn việc tạo ra các vectơ tấn công:

```
get
```

Truy xuất dữ liệu của một bí mật đã biết theo tên của nó.

```
list
```

Nhận danh sách tất cả bí mật và/hoặc *dữ liệu bí mật*.

```
watch
```

Xem mọi thay đổi bí mật và/hoặc thay đổi đối với *dữ liệu bí mật*.

Như bạn có thể tưởng tượng, những lỗi RBAC nhỏ, chẳng hạn như cấp quyền truy cập vào danh sách người dùng, sẽ làm lộ mọi Bí mật trong Không gian tên hoặc tệ hơn là toàn bộ cụm nếu ClusterRoleBinding vô tình được sử dụng. Sự thật là, trong nhiều trường hợp, người dùng không cần bất kỳ quyền nào trong số này.  Điều này là do RBAC của người dùng không xác định những bí mật nào mà khối lượng công việc có thể truy cập được. Nói chung, kubelet chịu trách nhiệm cung cấp bí mật cho (các) vùng chứa trong Pod.  Tóm lại, miễn là Pod của bạn tham chiếu đến một bí mật hợp lệ, kubelet sẽ cung cấp bí mật đó thông qua các phương tiện bạn chỉ định. Có một số lựa chọn về cách chúng tôi tiết lộ bí mật trong khối lượng công việc, sẽ được đề cập tiếp theo.

## Phạm vi bí mật

Việc kubelet xử lý việc truy xuất và tiêm bí mật rất thuận tiện.  Tuy nhiên, điều này đặt ra câu hỏi, Làm thế nào để kubelet biết liệu ứng dụng của tôi có thể truy cập vào một bí mật hay không?  Mô hình truy cập khối lượng công việc vào các bí mật trong Kubernetes rất đơn giản, dù tốt hơn hay tệ hơn. Bí mật nằm trong phạm vi Không gian tên, nghĩa là nếu không sao chép Bí mật trên các Không gian tên, một Pod chỉ có thể tham chiếu (các) Bí mật trong Không gian tên của nó.  Điều này cũng có nghĩa là các Pod có thể truy cập  *bất kỳ* Bí mật nào có sẵn trong

Không gian tên. Đây là một lý do khiến việc xem xét cẩn thận cách chia sẻ Không gian tên giữa các khối lượng công việc là rất quan trọng. Nếu mô hình này không được chấp nhận, có nhiều cách để thêm các kiểm tra bổ sung ở lớp kiểm soát tiếp nhận, điều này sẽ được đề cập trong chương sau.

### Các mô hình tiêu dùng bí mật

Đối với khối lượng công việc muốn sử dụng Bí mật, có một số lựa chọn. Tùy chọn về cách nhập dữ liệu bí mật có thể phụ thuộc vào ứng dụng.  Tuy nhiên, có sự đánh đổi đối với cách tiếp cận bạn chọn.  Trong các phần tiếp theo, chúng ta sẽ xem xét ba phương pháp sử dụng dữ liệu bí mật trong khối lượng công việc.

### Biến môi trường

Dữ liệu bí mật có thể được đưa vào các biến môi trường.  Trong khối lượng công việc YAML, một khóa tùy ý và tham chiếu đến bí mật có thể được chỉ định. Đây có thể là một tính năng thú vị dành cho khối lượng công việc chuyển sang Kubernetes vốn đã có biến môi trường bằng cách giảm nhu cầu thay đổi mã ứng dụng.  Hãy xem xét ví dụ về Pod sau:

```
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  containers:
  - name: nginx
    image: nginx
    env:
      - name: USER
        valueFrom:
          secretKeyRef:
            name: mysecret
            key: dbuser
      - name: PASS
        valueFrom:
          secretKeyRef:
            name: mysecret
            key: dbkey
```

Khóa biến môi trường sẽ có sẵn trong ứng dụng.

Tên của đối tượng Bí mật trong Kubernetes.

Khóa trong đối tượng Bí mật cần được đưa vào biến `USER`.

Nhược điểm của việc tiết lộ bí mật trong các biến môi trường là chúng không có khả năng tải lại nóng. Thay đổi trong đối tượng Bí mật sẽ không được phản ánh cho đến khi Pod được tạo lại.

Điều này có thể xảy ra thông qua sự can thiệp thủ công hoặc các sự kiện của hệ thống, chẳng hạn như nhu cầu chia sẻ lại. Ngoài ra, cần lưu ý rằng một số người coi các bí mật trong các biến môi trường kém an toàn hơn so với việc đọc từ ổ đĩa gắn kết. Điểm này có thể còn gây tranh cãi, nhưng công bằng mà nói thì chỉ ra một số cơ hội phổ biến để rò rỉ. Cụ thể là khi kiểm tra các tiến trình hoặc thời gian chạy của vùng chứa, có thể có nhiều cách để xem các biến môi trường ở dạng văn bản thuần túy. Ngoài ra, một số khung, thư viện hoặc ngôn ngữ có thể hỗ trợ các chế độ gỡ lỗi hoặc sự cố trong đó chúng chuyển (xuất) các biến môi trường ra nhật ký.  Trước khi sử dụng các biến môi trường, những rủi ro này cần được xem xét.

### Các tập

Ngoài ra, các đối tượng bí mật có thể được tiêm qua các tập. Trong YAML của khối lượng công việc, một ổ đĩa được định cấu hình để tham chiếu bí mật.  Vùng chứa bí mật sẽ được đưa vào các tham chiếu đến tập đó bằng cách sử dụng `volumeMount`:

```
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  containers:
  - name: nginx
    image: nginx
    volumeMounts:
    - name: creds
      readOnly: true
      mountPath: "/etc/credentials"
  volumes:
  - name: creds
    secret:
      secretName: mysecret
```

Khối lượng cấp độ nhóm có sẵn để gắn kết. Tên được chỉ định phải được tham chiếu trong mount.

Đối tượng âm lượng để gắn vào hệ thống tập tin vùng chứa.

Nơi gắn kết được cung cấp trong hệ thống tập tin vùng chứa.

Với bảng kê khai Pod này, dữ liệu bí mật có sẵn trong  */etc/credentials* với mỗi cặp khóa/giá trị trong đối tượng bí mật sẽ nhận được tệp riêng:

```
root@nginx:/# cat /etc/credentials/db
dbkey   dbuser
```

Lợi ích lớn nhất của phương pháp tiếp cận khối lượng là các bí mật có thể được cập nhật một cách linh hoạt mà không cần khởi động lại Pod. Khi nhìn thấy một thay đổi đối với bí mật, kubelet sẽ tải lại bí mật và nó sẽ hiển thị như được cập nhật trong hệ thống tệp của vùng chứa. Nó quan trọng để thông báo rằng kubelet đang sử dụng tmpfs, trên Linux, để đảm bảo dữ liệu bí mật được lưu trữ riêng trong bộ nhớ.  Chúng ta có thể thấy điều này bằng cách kiểm tra tệp bảng gắn trên máy chủ Linux:

```
# grep 'secret/creds' secret/creds
```

```
tmpfs
/var/lib/kubelet/pods/
e98df9fe-a970-416b-9ddf-bcaff15dff87/volumes/
kubernetes.io~secret/creds tmpfs rw,relatime 0 0
```

Nếu `nginx` Pod bị xóa khỏi máy chủ này, thì phần gắn kết này sẽ bị loại bỏ. Với mô hình này, điều đặc biệt quan trọng là phải lưu ý rằng Dữ liệu bí mật *không bao giờ* có kích thước lớn. Lý tưởng nhất là nó chứa thông tin xác thực hoặc khóa và không bao giờ được sử dụng làm cơ sở dữ liệu giả. Từ góc độ ứng dụng, chỉ cần xem thư mục hoặc tệp, sau đó đưa lại các giá trị vào ứng dụng, là tất cả những gì cần làm để xử lý một thay đổi bí mật. Không cần phải hiểu hoặc giao tiếp với máy chủ API Kubernetes. Đây là mẫu lý tưởng mà chúng tôi đã thấy thành công trong nhiều khối lượng công việc.

**Mức tiêu thụ API ứng dụng khách** Mô hình tiêu thụ cuối cùng, Tiêu thụ API khách hàng, không phải là tính năng cốt lõi của Kubernetes.  Mô hình này đặt trách nhiệm giao tiếp với kube-apiserver lên ứng dụng để truy xuất (các) Bí mật và đưa chúng vào ứng dụng. Có một số framework và thư viện giúp việc giao tiếp với Kubernetes trở nên đơn giản đối với ứng dụng của bạn. Đối với Java, Spring Cloud Kubernetes của Spring mang chức năng này vào các ứng dụng Spring. Nó sử dụng loại Spring PropertySource thường được sử dụng và cho phép kết nối nó bằng cách kết nối với Kubernetes và truy xuất Bí mật và/hoặc Bản đồ cấu hình.

### Thận trọng: Hãy xem xét cẩn thận phương pháp này

Mặc dù có thể sử dụng các đối tượng Bí mật trực tiếp từ ứng dụng khách nhưng chúng tôi thường không khuyến khích phương pháp này.  Trước đây, chúng ta đã nói về mối quan hệ của Spring với việc gắn kết các bí mật nhưng lại nói chuyện với máy chủ API cho ConfigMap. Ngay cả trong trường hợp của ConfigMaps, việc yêu cầu mỗi ứng dụng giao tiếp trực tiếp với máy chủ API là không lý tưởng.  Từ quan điểm triết học, khi có thể, chúng tôi muốn ứng dụng không biết nó đang chạy ở đâu. Có nghĩa là, nếu chúng ta có thể làm cho nó chạy trên VM như trên Kubernetes hoặc dịch vụ container khác thì điều đó tốt hơn.  Hầu hết các ngôn ngữ và khung công tác đều có các nguyên hàm cần thiết để đọc các biến và tệp môi trường.  Kubelet có thể đảm bảo bộ chứa của chúng tôi nhận được dữ liệu Bí mật thông qua các phương tiện này, vậy tại sao lại thêm logic dành riêng cho nhà cung cấp vào ứng dụng của chúng tôi cho trường hợp sử dụng này? Bỏ triết lý sang một bên, đây là một ứng dụng khách khác sẽ cần kết nối và thiết lập đồng hồ trên máy chủ API.  Đây không chỉ là một kết nối không cần thiết khác mà giờ đây chúng tôi còn cần đảm bảo khối lượng công việc có được Tài khoản dịch vụ của riêng mình cùng với các tài khoản đi kèm.

RBAC để truy cập (các) đối tượng Bí mật của họ. Trong khi đó, khi ủy quyền công việc này cho kubelet, không cần có Tài khoản dịch vụ. Trên thực tế, Tài khoản dịch vụ (`default`) có thể và nên bị vô hiệu hóa hoàn toàn!

Bây giờ chúng ta đã đề cập đến việc sử dụng bí mật ở cấp độ khối lượng công việc, đã đến lúc nói về việc lưu trữ dữ liệu bí mật.

### Dữ liệu bí mật trong etcd

Giống như hầu hết các đối tượng Kubernetes, Bí mật được lưu trữ trong etcd. Theo mặc định, *không* mã hóa được thực hiện ở lớp Kubernetes trước khi lưu giữ Bí mật vào etcd.  Hình 7-3 cho thấy luồng bí mật từ bảng kê khai tới etcd.

![Hình](/img/p218-62.jpg)

*Hình 7-3. Luồng dữ liệu bí mật mặc định trong Kubernetes (etcd được đặt cùng vị* *trí đôi khi được chạy trên một máy chủ riêng).*

Mặc dù Kubernetes  *không* mã hóa dữ liệu bí mật nhưng điều này không ngụ ý quyền truy cập vào dữ liệu khi có được quyền truy cập phần cứng.  Hãy nhớ rằng mã hóa ở trạng thái lưu trữ có thể được thực hiện trên các đĩa thông qua các phương pháp như Thiết lập khóa hợp nhất Linux (LUKS), trong đó quyền truy cập vật lý vào phần cứng chỉ cho phép bạn truy cập vào dữ liệu được mã hóa. Đối với nhiều nhà cung cấp đám mây và trung tâm dữ liệu doanh nghiệp, đây là chế độ hoạt động mặc định.  Tuy nhiên, nếu chúng tôi có quyền truy cập `ssh` vào máy chủ đang chạy etcd và người dùng có đặc quyền hoặc có thể chuyển cấp quyền truy cập để xem hệ thống tệp của nó thì chúng tôi có thể có quyền truy cập vào dữ liệu bí mật.

Đối với một số trường hợp, mô hình mặc định này có thể được chấp nhận. etcd có thể được chạy bên ngoài máy chủ API Kubernetes, đảm bảo nó được phân tách bởi ít nhất một bộ ảo hóa. Trong mô hình này, kẻ tấn công có thể cần có quyền truy cập root vào nút etcd, tìm vị trí dữ liệu và sau đó đọc các bí mật từ cơ sở dữ liệu etcd. Điểm truy cập khác sẽ là kẻ thù có quyền truy cập root vào máy chủ API, định vị máy chủ API và chứng chỉ etcd, sau đó mạo danh máy chủ API khi liên lạc với etcd để đọc bí mật. Cả hai trường hợp đều giả định các vi phạm tiềm ẩn khác. Ví dụ: kẻ tấn công sẽ phải có quyền truy cập vào mạng nội bộ hoặc mạng con đang chạy các thành phần mặt phẳng điều khiển. Ngoài ra, họ cần lấy khóa thích hợp để `ssh` vào nút. Thành thật mà nói, rất có thể một sai lầm của RBAC hoặc một thỏa thuận trong ứng dụng sẽ làm lộ bí mật trước vụ án này.

Để hiểu rõ hơn về mô hình mối đe dọa, hãy xem xét một ví dụ về cách kẻ tấn công có thể truy cập vào Bí mật. Hãy xem xét trường hợp kẻ tấn công SSH và giành được quyền truy cập root vào nút kube-apiserver. Kẻ tấn công có thể thiết lập một tập lệnh như sau:

```
#!/bin/bash
```

```
# Change this based on location of etcd nodes
ENDPOINTS='192.168.3.43:2379'
```

```
ETCDCTL_API=3 etcdctl \
  --endpoints=${ENDPOINTS} \
  --cacert="/etc/kubernetes/pki/etcd/ca.crt" \
  --cert="/etc/kubernetes/pki/apiserver-etcd-client.crt" \
  --key="/etc/kubernetes/pki/apiserver-etcd-client.key" \
  ${@}
```

Chứng chỉ và vị trí khóa nhìn thấy trong đoạn mã này là mặc định khi Kubernetes được kubeadm khởi động. Chứng chỉ này cũng được nhiều công cụ như cluster-api sử dụng. etcd lưu trữ dữ liệu bí mật trong thư mục  */registry/secrets/${NAMESPACE}/$* *{SECRET\_NAME*.  Sử dụng tập lệnh này để lấy bí mật, có tên `login1`, sẽ trông như sau:

```
# ./etcctl-script get /registry/secrets/default/login1
```

```
/registry/secrets/default/login1
k8s
```

```
v1Secret
```

```
login1default"*$6c991b48-036c-48f8-8be3-58175913915c2bB
0kubectl.kubernetes.io/last-applied-configuration{"apiVersion":"v1","data":
{"dbkey":"YmVhcmNhbm9lCg==","dbuser":"aGVwdGlvCg=="},"kind":"Secret",
"metadata":{"annotations":{},"name":"login1","namespace":"default"},
"type":"Opaque"}
z
dbkey
bearcanoe
```

```
dbuserheptio
Opaque"
```

Với điều này, chúng ta đã xâm phạm thành công bí mật`login1`.

Mặc dù việc lưu trữ Bí mật mà không mã hóa có thể được chấp nhận nhưng nhiều nhà khai thác nền tảng chọn không dừng lại ở đây. Kubernetes hỗ trợ một số cách để mã hóa dữ liệu trong etcd, nâng cao khả năng phòng thủ của bạn đối với các bí mật. Chúng bao gồm các mô hình hỗ trợ mã hóa ở trạng thái nghỉ (nơi mã hóa xảy ra ở lớp Kubernetes) trước khi nó nằm trong etcd.  Những mô hình này bao gồm mã hóa khóa tĩnh và mã hóa phong bì.

## Mã hóa khóa tĩnh

Máy chủ API Kubernetes hỗ trợ mã hóa các bí mật ở trạng thái lưu trữ.  Điều này đạt được bằng cách cung cấp cho máy chủ API Kubernetes một khóa mã hóa mà nó sẽ sử dụng để mã hóa tất cả các đối tượng bí mật trước khi lưu chúng vào etcd. Hình 7-4 cho thấy luồng bí mật khi mã hóa khóa tĩnh được thực hiện.

![Hình](/img/p220-63.jpg)

*Hình 7-4. Mối quan hệ giữa một khóa mã hóa, trên máy chủ API, được sử dụng để* *mã hóa các bí mật trước khi lưu trữ chúng trong etcd.*

Khóa được giữ trong `EncryptionConfiguration`, được sử dụng để mã hóa và giải mã các đối tượng Bí mật khi chúng di chuyển qua máy chủ API. Nếu kẻ tấn công có quyền truy cập vào etcd, họ sẽ thấy dữ liệu được mã hóa bên trong, nghĩa là dữ liệu Bí mật không bị xâm phạm.  Khóa có thể được tạo bằng nhiều nhà cung cấp khác nhau, bao gồm secretbox, aescbc và aesgcm.

Mỗi nhà cung cấp đều có những đánh đổi riêng và chúng tôi khuyên bạn nên làm việc với nhóm bảo mật của mình để chọn tùy chọn thích hợp.  Vấn đề Kubernetes #81127 là một bài đọc hay về một số điều cần cân nhắc xung quanh các nhà cung cấp này. Nếu doanh nghiệp của bạn cần tuân thủ các tiêu chuẩn như Tiêu chuẩn xử lý thông tin liên bang (FIPS), những lựa chọn này cần được xem xét cẩn thận.  Trong ví dụ của chúng tôi, chúng tôi sẽ sử dụng hộp bí mật, hoạt động như một nhà cung cấp mã hóa an toàn và hiệu quả. Để thiết lập mã hóa khóa tĩnh, chúng ta phải tạo khóa 32 byte. Mô hình mã hóa và giải mã của chúng tôi là đối xứng, do đó, một khóa duy nhất phục vụ cả hai mục đích. Cách bạn tạo khóa có thể khác nhau giữa các doanh nghiệp.  Sử dụng máy chủ Linux, chúng ta có thể dễ dàng sử dụng `/dev/urandom` nếu hài lòng với entropy của nó:

```
head -c 32 /dev/urandom | base64
```

Khi sử dụng dữ liệu quan trọng này, EncryptionConfiguration sẽ được thêm vào tất cả các nút đang chạy máy chủ kube-apiserver. Tệp tĩnh này phải được thêm bằng cách sử dụng quản lý cấu hình như ansible hoặc KubeadmConfigSpec nếu sử dụng API cụm. Điều này đảm bảo các phím có thể được thêm, xóa và xoay. Ví dụ sau giả định cấu hình được lưu trữ tại */etc/kubernetes/pki/secrets/encryption-config.yaml*:

```
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
    - secrets
    providers:
    - secretbox:
        keys:
        - name: secret-key-1
          secret: u7mcOcHKbFh9eVluB18hbFIsVfwpvgbXv650QacDYXA==
    # identity is a required (default) provider
    - identity: {}
```

Danh sách các nhà cung cấp được sắp xếp theo thứ tự, nghĩa là quá trình mã hóa sẽ luôn diễn ra bằng khóa đầu tiên và quá trình giải mã sẽ được thực hiện theo thứ tự các khóa được liệt kê.  Danh tính là nhà cung cấp văn bản thuần túy mặc định và phải là nhà cung cấp cuối cùng. Nếu là lần đầu tiên, bí mật sẽ không được mã hóa. Để tôn trọng cấu hình trước đó, mọi phiên bản của kube-apiserver phải được cập nhật để tải EncryptionConfiguration cục bộ.  Trong  */etc/kubernetes/manifests/* *kube-apiserver.yaml*, một đối số có thể được thêm vào như sau.

```
--encryption-provider-config=/etc/kubernetes/pki/secrets/encryption-config.yaml
```

Sau khi (các) kube-apiserver khởi động lại, thay đổi này sẽ có hiệu lực và các bí mật sẽ được mã hóa trước khi gửi tới etcd. Việc khởi động lại kube-apiserver có thể tự động. Ví dụ: khi sử dụng Pod tĩnh để chạy máy chủ API, một thay đổi đối với tệp kê khai sẽ kích hoạt quá trình khởi động lại.  Sau khi vượt qua các giai đoạn thử nghiệm, bạn nên cung cấp trước cho máy chủ tệp này và đảm bảo `encryption-provider` được bật theo mặc định. Bạn có thể thêm tệp EncryptionConfiguration bằng các công cụ quản lý cấu hình như Ansible hoặc với cluster-api, bằng cách đặt tệp tĩnh đó trong kubeadmConfigSpec. Lưu ý cách tiếp cận cluster-api này sẽ đưa EncryptionConfiguration vào dữ liệu người dùng;  đảm bảo dữ liệu người dùng được mã hóa!  Việc thêm cờ `encryption-provider-config` vào máy chủ API có thể được thực hiện bằng cách thêm đối số vào `apiServer` trong ClusterConfiguration, giả sử bạn đang sử dụng kubeadm. Nếu không, hãy đảm bảo cờ hiện diện dựa trên cơ chế khởi động máy chủ của bạn.

Để xác thực mã hóa, bạn có thể áp dụng một đối tượng bí mật mới cho máy chủ API. Giả sử bí mật được đặt tên là `login2`, bằng cách sử dụng tập lệnh từ phần trước, chúng ta có thể truy xuất nó như sau:

```
# ./etcctl-script get /registry/secrets/default/login2
```

```
/registry/secrets/default/login2
k8s:enc:secretbox:v1:secret-key-1:^Dʜ
                                     HN,lU/:L kdR<_h (fO$V
y.
  r/m
MٜjVĄGP<%B0kZHY}->q|&c?a\i#xoZsVXd+8_rCצgcj[Mv<X5N):MQ'7t
```

```
'pLBxq)ݡb݉/+r49`ޓf
                 6(iciQⰪſ$'.ejbprλ=Cp+R-D%q!r/pbv1_.izyPlQ)1!7@X\0
                                                                  EiĿr(dwlS
```

Ở đây chúng ta có thể thấy dữ liệu được mã hóa hoàn toàn trong etcd. Lưu ý rằng có siêu dữ liệu chỉ định nhà cung cấp (`secretbox`) và khóa (`secret-key-1`) nào được sử dụng để thực hiện mã hóa. Điều này rất quan trọng đối với Kubernetes vì nó hỗ trợ nhiều nhà cung cấp và khóa cùng một lúc. Bất kỳ đối tượng nào được tạo trước khi khóa mã hóa được đặt; giả sử `login1` có thể được truy vấn và vẫn hiển thị ở dạng văn bản thuần túy:

```
# ./etcctl-script get /registry/secrets/default/login1
```

```
/registry/secrets/default/login1
k8s
```

Điều này thể hiện hai khái niệm quan trọng. Một, `login1` *không* được mã hóa. Khi khóa mã hóa được đặt đúng chỗ, chỉ những đối tượng bí mật mới được tạo hoặc thay đổi mới được mã hóa bằng khóa này. Thứ hai, khi quay trở lại kube-apiserver, không có ánh xạ nhà cung cấp/khóa nào xuất hiện và sẽ không thử giải mã. Khái niệm sau này rất quan trọng vì bạn nên xoay các khóa mã hóa trong một khoảng thời gian xác định. Giả sử bạn xoay vòng ba tháng một lần. Khi ba tháng trôi qua, chúng tôi sẽ thay đổi Cấu hình mã hóa như sau:

```
- secretbox:
        keys:
        - name: secret-key-2
          secret: xgI5XTIRQHN/C6mlS43MuAWTSzuwkGSvIDmEcw6DDl8=
        - name: secret-key-1
          secret: u7mcOcHKbFh9eVluB18hbFIsVfwpvgbXv650QacDYXA=
```

Điều  *quan trọng* là `secret-key-1` không bị xóa.  Mặc dù nó sẽ không được sử dụng cho mã hóa mới, nhưng nó được sử dụng cho các đối tượng bí mật hiện có, được nó mã hóa trước đó, để giải mã! Việc xóa khóa này sẽ ngăn máy chủ API trả lại các đối tượng bí mật, chẳng hạn như `login2`, cho máy khách.  Vì khóa này là khóa đầu tiên nên nó sẽ được sử dụng cho tất cả các mã hóa mới.  Khi các đối tượng bí mật được cập nhật, chúng sẽ được mã hóa lại bằng khóa mới này theo thời gian.  Cho đến lúc đó, khóa gốc có thể vẫn còn trong danh sách dưới dạng tùy chọn giải mã dự phòng. Nếu xóa khóa, bạn sẽ thấy các phản hồi sau từ máy khách của mình:

```
Error from server (InternalError): Internal error occurred: unable to transform
key "/registry/secrets/default/login1": no matching key was found for the
provided Secretbox transformer
```

**Khuyến nghị của tác giả: Tìm hiểu các vectơ mới** Với mỗi bước được thực hiện để tăng cường khả năng phòng thủ theo chiều sâu, điều quan trọng là bạn phải hiểu các vectơ tấn công đã thay đổi như thế nào.  Mô hình mã hóa khóa tĩnh chắc chắn an toàn hơn không mã hóa. Tuy nhiên, lưu ý rằng khóa mã hóa nằm trên cùng một máy chủ tại máy chủ API. Nhiều triển khai Kubernetes chạy etcd và kubeapiserver trên cùng một máy chủ, nghĩa là với quyền truy cập root, kẻ tấn công có thể giải mã dữ liệu mà chúng truy vấn từ etcd.  Tốt nhất, bạn không nên chỉ dựa vào mã hóa ở trạng thái lưu trữ bằng khóa tĩnh. Nếu điều này không thể chấp nhận được thì có lẽ đã đến lúc cân nhắc sử dụng kho lưu trữ bí mật bên ngoài hoặc tận dụng plugin KMS.  Cả hai cách tiếp cận thay thế này đều được đề cập trong các phần tiếp theo.

## Mã hóa phong bì

Kubernetes 1.10 trở lên hỗ trợ tích hợp với KMS để đạt được mã hóa đường bao.  Mã hóa phong bì bao gồm hai khóa: khóa mã hóa khóa (KEK) và khóa mã hóa dữ liệu (DEK). KEK được lưu trữ bên ngoài trong KMS và không gặp rủi ro trừ khi nhà cung cấp KMS bị xâm phạm.  KEK được sử dụng để mã hóa DEK, chịu trách nhiệm mã hóa các đối tượng Bí mật.  Mỗi đối tượng Bí mật có DEK riêng để mã hóa và giải mã dữ liệu.  Vì DEK được mã hóa bằng KEK nên chúng có thể được lưu trữ cùng với dữ liệu, giúp máy chủ kube-apiserver không cần phải biết nhiều khóa. Về mặt kiến trúc, luồng mã hóa đường bao sẽ trông giống như sơ đồ được hiển thị trong Hình 7-5.

![Hình](/img/p223-64.jpg)

*Hình 7-5. Luồng mã hóa bí mật bằng cách sử dụng mã hóa phong bì. Lớp KMS* *nằm bên ngoài cụm.*

Có thể có một số khác biệt trong cách hoạt động của quy trình này, tùy theo nhà cung cấp KMS, nhưng nhìn chung, điều này thể hiện cách thức hoạt động của mã hóa đường bao.  Có nhiều lợi ích cho mô hình này:

- KMS nằm ngoài Kubernetes, tăng cường bảo mật thông qua sự cô lập.
- Việc tập trung hóa KEK cho phép xoay phím dễ dàng.
- Việc tách DEK và KEK có nghĩa là dữ liệu bí mật không bao giờ được gửi đến hoặc được KMS biết đến
- KMS chỉ liên quan đến việc giải mã DEK.
- Mã hóa DEK có nghĩa là chúng dễ dàng được lưu trữ cùng với bí mật của chúng, giúp việc quản lý các khóa liên quan đến bí mật của chúng trở nên dễ dàng.

Các plugin của nhà cung cấp hoạt động bằng cách chạy một vùng chứa đặc quyền triển khai máy chủ gRPC có thể giao tiếp với KMS từ xa. Vùng chứa này chỉ chạy trên các nút chính nơi có máy chủ kube-apiserver. Sau đó, tương tự như thiết lập mã hóa trong phần trước, EncryptionConfiguration phải được thêm vào các nút chính với các cài đặt để giao tiếp với plug-in KMS:

```
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
- resources:
- secrets
providers:
- kms:
    name: myKmsPlugin
    endpoint: unix:///tmp/socketfile.sock
    cachesize: 100
    timeout: 3s
# required, but not used for encryption
- identity: {}
```

Giả sử EncryptionConfiguration được lưu trên mỗi nút chính tại */etc/kuber-netes/pki/secrets/encryption-config.yaml*, các đối số kube-apiserver phải được cập nhật để bao gồm những thông tin sau:

```
--encryption-provider-config=/etc/kubernetes/pki/secrets/encryption-config.yaml
```

Việc thay đổi giá trị sẽ khởi động lại kube-apiserver.  Nếu không, cần phải khởi động lại để thay đổi có hiệu lực.

Từ góc độ thiết kế, đây là một mô hình khả thi. Tuy nhiên, việc triển khai plug-in KMS còn khan hiếm và những cái tồn tại thì chưa hoàn thiện. Khi chúng tôi viết cuốn sách này, những điểm dữ liệu sau đây là đúng.  Không có bản phát hành được gắn thẻ nào cho nhà cung cấp mã hóa aws (AWS) hoặc plugin k8s-cloudkms (Google). Plug-in kubernetes-km của Azure có những hạn chế đáng chú ý, chẳng hạn như không hỗ trợ xoay khóa. Vì vậy, ngoại trừ việc chạy trong dịch vụ được quản lý, chẳng hạn như GKE nơi trình cắm KMS tự động có sẵn và được Google hỗ trợ, việc sử dụng có thể không ổn định. Cuối cùng, plug-in KMS không phụ thuộc vào nhà cung cấp đám mây duy nhất hiện có là plugin kubernetes-vault-kms-, plugin này chỉ được triển khai một phần và đã được lưu trữ (bị bỏ rơi).

### Nhà cung cấp bên ngoài

Kubernetes không phải là thứ mà chúng tôi coi là cửa hàng bí mật cấp doanh nghiệp. Mặc dù nó cung cấp API bí mật sẽ được sử dụng cho những thứ như Tài khoản dịch vụ, nhưng đối với dữ liệu bí mật của doanh nghiệp, nó có thể bị thiếu. Vốn dĩ không có gì sai khi sử dụng nó để lưu trữ bí mật ứng dụng, miễn là bạn hiểu rõ các rủi ro và các tùy chọn, phần lớn là những gì chương này đã mô tả cho đến nay! Tuy nhiên, nhiều khách hàng của chúng tôi yêu cầu nhiều hơn những gì Secret API có thể cung cấp, đặc biệt là những khách hàng làm việc trong các lĩnh vực như dịch vụ tài chính. Những người dùng này cần các khả năng như tích hợp với mô-đun bảo mật phần cứng (HSM) và có các chính sách xoay vòng khóa nâng cao. Hướng dẫn chung của chúng tôi là bắt đầu với những gì Kubernetes cung cấp và xem liệu các phương pháp tăng cường bảo mật (tức là mã hóa) của nó có phù hợp hay không. Như đã mô tả trong phần trước, các mô hình mã hóa KMS cung cấp mã hóa đường bao cung cấp một câu chuyện khá thuyết phục về tính an toàn của dữ liệu bí mật trong etcd.  Nếu chúng tôi cần mở rộng ra ngoài phạm vi này (và chúng tôi thường làm như vậy), thì chúng tôi sẽ xem xét những công cụ quản lý bí mật nào đã tồn tại trước đó mà (các) nhóm kỹ thuật có kiến thức vận hành. Việc vận hành các hệ thống quản lý bí mật ở trạng thái sẵn sàng sản xuất có thể là một nhiệm vụ đầy thách thức, tương tự như việc vận hành bất kỳ dịch vụ trạng thái nào trong đó dữ liệu chứa trong đó không chỉ cần có tính sẵn sàng cao mà còn được bảo vệ khỏi những kẻ tấn công tiềm năng.

## Vault

Vault là một dự án mã nguồn mở của HashiCorp. Cho đến nay, đây là dự án phổ biến nhất mà chúng tôi thực hiện với khách hàng của mình khi nói đến các giải pháp quản lý bí mật. Vault đã tìm ra một số cách để tích hợp vào không gian gốc trên đám mây. Công việc đã được thực hiện xung quanh việc cung cấp khả năng tích hợp hạng nhất trong các framework như Spring và trong chính Kubernetes. Một mô hình mới nổi là chạy Vault trong Kubernetes và cho phép Vault sử dụng API TokenReview để xác thực các yêu cầu đối với Máy chủ API Kubernetes. Tiếp theo, chúng ta sẽ khám phá hai điểm tích hợp Kubernetes phổ biến, bao gồm sidecar và initContainer cùng với một cách tiếp cận mới hơn, tích hợp CSI. **Cyberark** Cyberark là một lựa chọn phổ biến khác mà chúng tôi thấy với khách hàng.  Với tư cách là một công ty, nó đã tồn tại được một thời gian và chúng tôi thường nhận thấy các khoản đầu tư đã tồn tại từ trước cũng như mong muốn tích hợp Kubernetes với nó.  Cyberark cung cấp Nhà cung cấp thông tin xác thực và Nhà cung cấp quyền truy cập động (DAP).  DAP cung cấp nhiều cơ chế doanh nghiệp mà quản trị viên Kubernetes có thể muốn tích hợp. Tương tự như Vault, nó hỗ trợ khả năng sử dụng initContainers cùng với ứng dụng của bạn để giao tiếp với DAP.

**External Providers** **|** **203**

## Tích hợp tiêm

Sau khi có kho lưu trữ bí mật bên ngoài cho khối lượng công việc trong Kubernetes, sẽ có một số tùy chọn để truy xuất.  Phần này đề cập đến các phương pháp tiếp cận này, các khuyến nghị và sự đánh đổi của chúng tôi.  Chúng tôi sẽ đề cập đến từng phương pháp thiết kế để sử dụng bí mật và mô tả cách triển khai Vault.

Cách tiếp cận này chạy một thùng chứa initContainer và/hoặc sidecar để liên lạc với một kho lưu trữ bí mật bên ngoài. Thông thường, các bí mật được đưa vào hệ thống tệp của Pod, làm cho chúng có sẵn cho tất cả các vùng chứa đang chạy trong Pod.  Chúng tôi thực sự khuyên bạn nên sử dụng phương pháp này khi có thể.  Lợi ích chính là nó tách hoàn toàn kho lưu trữ bí mật khỏi ứng dụng. Tuy nhiên, điều này làm cho nền tảng trở nên phức tạp hơn, vì việc tạo điều kiện cho việc tiêm bí mật hiện là một sản phẩm được cung cấp trên nền tảng dựa trên Kubernetes. Việc triển khai mô hình này của Vault sử dụng MutatingWebhook hướng vào một bộ phun tác nhân vault.  Khi Pod được tạo, dựa trên các chú thích, vault-agent-injector sẽ thêm initContainer (được sử dụng để truy xuất bí mật ban đầu) và một thùng chứa sidecar để cập nhật bí mật, nếu cần.  Hình 7-6 minh họa luồng tương tác này giữa Pod và Vault.

![Hình](/img/p226-65.jpg)

*Hình 7-6. Kiến trúc tiêm Sidecar. Cùng với my-app-container, tất cả Vault Pod đều* *được chạy dưới dạng sidecar.*

Cấu hình của MutatingWebhook sẽ chèn các vùng chứa dành riêng cho vault này như sau:

```
apiVersion: admissionregistration.k8s.io/v1
kind: MutatingWebhookConfiguration
metadata:
  labels:
    app.kubernetes.io/instance: vault
    app.kubernetes.io/managed-by: Helm
    app.kubernetes.io/name: vault-agent-injector
  name: vault-agent-injector-cfg
webhooks:
- admissionReviewVersions:
  - v1beta1
  clientConfig:
    caBundle: REDACTED
    service:
```

```
      name: vault-agent-injector-svc
      namespace: default
      path: /mutate
      port: 443
  failurePolicy: Ignore
  matchPolicy: Exact
  name: vault.hashicorp.com
  namespaceSelector: {}
  objectSelector: {}
  reinvocationPolicy: Never
  rules:
  - apiGroups:
    - ""
    apiVersions:
    - v1
    operations:
    - CREATE
    - UPDATE
    resources:
    - pods
    scope: '*'
  sideEffects: Unknown
  timeoutSeconds: 30
```

MutatingWebhook được gọi trong mọi sự kiện Pod CREATE hoặc UPDATE. Mặc dù việc đánh giá sẽ diễn ra trên mọi Pod, nhưng không phải mọi Pod sẽ bị đột biến hoặc được tiêm tác nhân vault.  Vault-agent-injector đang tìm kiếm hai chú thích trong mỗi thông số Pod:

```
vault.hashicorp.com/agent-inject: "true"
```

Hướng dẫn trình tiêm bao gồm một initContainer tác nhân vault, truy xuất các bí mật và ghi chúng vào hệ thống tệp của Pod, trước khi các vùng chứa khác khởi động. `vault.hashicorp.com/agent-inject-status: "update"`

Hướng dẫn người tiêm bao gồm một sidecar vault-agent, chạy cùng với khối lượng công việc. Nó sẽ cập nhật bí mật nếu nó thay đổi trong Vault. initContainer vẫn chạy ở chế độ này.  Tham số này là tùy chọn và khi không được đưa vào thì sidecar sẽ không được thêm vào.

Khi vault-agent-injector thực hiện đột biến dựa trên `vault.hashicorp.com/` `agent-inject: "true"`, thông tin sau sẽ được thêm vào:

```
initContainers:
- args:
  - echo ${VAULT_CONFIG?} | base64 -d > /tmp/config.json
  - vault agent -config=/tmp/config.json
  command:
  - /bin/sh
  - -ec
  env:
  - name: VAULT_CONFIG
```

**External Providers** **|** **205**

```
    value: eyJhd
  image: vault:1.3.2
  imagePullPolicy: IfNotPresent
  name: vault-agent-init
  securityContext:
    runAsGroup: 1000
    runAsNonRoot: true
    runAsUser: 100
  volumeMounts:
  - mountPath: /vault/secrets
    name: vault-secrets
```

Khi vault-agent-injector nhìn thấy chú thích `vault.hashicorp.com/agent-` `inject-status: "update"`, nội dung sau sẽ được thêm vào:

```
containers:
  #
  # ORIGINAL WORKLOAD CONTAINER REMOVED FOR BREVITY
  #
- name: vault-agent
  args:
  - echo ${VAULT_CONFIG?} | base64 -d > /tmp/config.json
  - vault agent -config=/tmp/config.json
  command:
  - /bin/sh
  - -ec
  env:
  - name: VAULT_CONFIG
    value: asdfasdfasd
  image: vault:1.3.2
  imagePullPolicy: IfNotPresent
  securityContext:
    runAsGroup: 1000
    runAsNonRoot: true
    runAsUser: 100
  volumeMounts:
  - mountPath: /vault/secrets
    name: vault-secrets
```

Với sự hiện diện của các tác nhân, họ sẽ truy xuất và tải xuống các bí mật dựa trên chú thích Pod, chẳng hạn như chú thích sau yêu cầu bí mật cơ sở dữ liệu từ Vault:

```
vault.hashicorp.com/agent-inject-secret-db-creds: "serets/db/creds"
```

Theo mặc định, giá trị bí mật sẽ được giữ nguyên như thể bản đồ cờ vây được in ra. Về mặt cú pháp, nó xuất hiện như sau. Tất cả bí mật được đưa vào */vault/secrets*:

```
key: map[k:v],
key: map[k:v]
```

Để đảm bảo rằng định dạng của bí mật là tối ưu cho việc sử dụng, Vault hỗ trợ thêm mẫu vào chú thích của Pod. Điều này sử dụng khuôn mẫu Go tiêu chuẩn. Vì ví dụ: để tạo chuỗi kết nối JDBC, mẫu sau có thể được áp dụng cho bí mật có tên `creds`:

```
spec:
  template:
    metadata:
      annotations:
        vault.hashicorp.com/agent-inject: "true"
        vault.hashicorp.com/agent-inject-status: "update"
        vault.hashicorp.com/agent-inject-secret-db-creds: "secrets/db/creds"
        vault.hashicorp.com/agent-inject-template-db-creds: |
          {{- with secret "secrets/db/creds" -}}
          jdbc:oracle:thin:{{ .Data.data.username }}/{{ .Data.data.password }}
          {{- end }}
```

Lĩnh vực phức tạp chính trong mô hình này là xác thực và ủy quyền của Pod yêu cầu. Vault cung cấp một số phương thức xác thực. Khi chạy Vault trong Kubernetes và đặc biệt là trong mô hình chèn sidecar này, bạn có thể muốn thiết lập Vault để xác thực với Kubernetes để Pod có thể cung cấp mã thông báo Tài khoản dịch vụ hiện có của họ làm danh tính. Việc thiết lập cơ chế xác thực này xuất hiện như sau:

```
# from within a vault container
```

```
vault write auth/kubernetes/config \
    kubernetes_host="https://$KUBERNETES_PORT_443_TCP_ADDR:443" \
    kubernetes_ca_cert=@/var/run/secrets/kubernetes.io/serviceaccount/ca.crt \
    token_reviewer_jwt=\
    "$(cat /var/run/secrets/kubernetes.io/serviceaccount/token)"
```

Biến môi trường này phải có trong Vault Pod theo mặc định.

Vị trí của mã thông báo Tài khoản dịch vụ của Pod này, được sử dụng để xác thực đối với máy chủ API Kubernetes khi thực hiện các yêu cầu TokenReview.

Khi các yêu cầu về bí mật được đưa vào Vault, Tài khoản dịch vụ của người yêu cầu có thể được Vault xác thực. Vault thực hiện điều này bằng cách liên lạc thông qua Kubernetes Token‐ Review API để xác thực danh tính của người yêu cầu. Giả sử danh tính được xác thực, Vault phải xác định xem Tài khoản dịch vụ có được phép truy cập bí mật hay không. Các chính sách ủy quyền và ràng buộc này giữa Tài khoản dịch vụ và chính sách phải được định cấu hình và duy trì trong Vault. Trong Vault, chính sách được viết như sau:

```
# from within a vault container
vault policy write team-a - <<EOF
```

```
path "secret/data/team-a/*" {
  capabilities = ["read"]
}
EOF
```

**External Providers** **|** **207**

Điều này đã tạo ra một chính sách trong Vault có tên là `team-a`, cung cấp quyền truy cập đọc vào tất cả bí mật trong *secret/data/team-a/*:

```
vault policy list
default
team-a
root
```

Bước cuối cùng là liên kết Tài khoản dịch vụ của người yêu cầu với chính sách để Vault có thể cấp quyền truy cập:

```
vault write auth/kubernetes/role/database \
    bound_service_account_names=webapp \
    bound_service_account_namespaces=team-a \
    policies=team-a \
    ttl=20m
```

Tên Tài khoản dịch vụ của người yêu cầu.

Không gian tên của người yêu cầu.

Ràng buộc liên kết tài khoản này với một hoặc nhiều chính sách.

Khoảng thời gian mà mã thông báo ủy quyền dành riêng cho vault sẽ tồn tại.  Sau khi hết hạn, authn/authz sẽ được thực hiện lại.

Quy trình dành riêng cho kho tiền mà chúng tôi đã khám phá cho đến nay có thể áp dụng cho bất kỳ loại cửa hàng quản lý bí mật bên ngoài nào.  Bạn sẽ phải đối mặt với một số chi phí liên quan đến việc tích hợp danh tính và ủy quyền xung quanh quyền truy cập bí mật khi xử lý các hệ thống ngoài lõi Kubernetes.

## Tích hợp CSI

Một cách tiếp cận mới hơn để tích hợp cửa hàng bí mật là tận dụng trình điều khiển cửa hàng bí mật-csi. Tại thời điểm viết bài này, đây là một dự án con Kubernetes trong kubernetes-sigs. Cách tiếp cận này cho phép tích hợp với các hệ thống quản lý bí mật ở cấp độ thấp hơn. Cụ thể, nó cho phép Pod có quyền truy cập vào các bí mật được lưu trữ bên ngoài mà không cần chạy sidecar hoặc initContainer để đưa dữ liệu bí mật vào Pod. Kết quả là sự tương tác bí mật có cảm giác giống một dịch vụ nền tảng hơn và ít giống thứ gì đó mà các ứng dụng cần tích hợp.  Trình điều khiển cửa hàng bí mật chạy trình điều khiển Pod (dưới dạng DaemonSet) trên mọi máy chủ, tương tự như cách bạn mong đợi trình điều khiển CSI hoạt động với nhà cung cấp bộ nhớ.

Sau đó, trình điều khiển sẽ dựa vào nhà cung cấp chịu trách nhiệm tra cứu bí mật trong hệ thống bên ngoài.  Trong trường hợp của Vault, điều này sẽ liên quan đến việc cài đặt tệp nhị phân `vault-provider` trên mọi máy chủ.  Vị trí nhị phân dự kiến sẽ là nơi gắn kết `provider-dir` của trình điều khiển. Tệp nhị phân này có thể tồn tại trước trên máy chủ hoặc phổ biến nhất là nó được cài đặt thông qua quy trình giống như DaemonSet.  Kiến trúc tổng thể sẽ xuất hiện gần giống với những gì được hiển thị trong Hình 7-7.

![Hình](/img/p231-66.jpg)

*Hình 7-7. Luồng tương tác trình điều khiển CSI.*

Đây là một cách tiếp cận khá mới có vẻ đầy hứa hẹn dựa trên UX và khả năng trừu tượng hóa các nhà cung cấp bí mật.  Tuy nhiên, nó đặt ra những thách thức bổ sung. Ví dụ: danh tính được xử lý như thế nào khi bản thân Pod không yêu cầu bí mật? Đây là điều mà người lái xe và/hoặc nhà cung cấp phải tìm ra vì họ đang đưa ra yêu cầu thay mặt cho Pod.  Hiện tại, chúng ta có thể xem API chính, bao gồm SecretProviderClass. Để tương tác với hệ thống bên ngoài như Vault, SecretProviderClass sẽ trông như sau:

```
apiVersion: secrets-store.csi.x-k8s.io/v1alpha1
kind: SecretProviderClass
metadata:
  name: apitoken
spec:
  provider: vault
  parameters:
    roleName: "teama"
    vaultAddress: "https://vault.secret-store:8000"
    objects:  |
      array:
        - |
          objectPath: "/secret/team-a"
          objectName: "apitoken"
          objectVersion: ""
```

Đây là vị trí của Vault và sẽ có Tên dịch vụ (`vault`), theo sau là Không gian tên `secret-store`.

Đây là đường dẫn trong Vault mà đối tượng Khóa/Giá trị được ghi vào.

**External Providers** **|** **209**

Đây chính là đối tượng thực tế cần tra cứu trong `team-a`.

Với SecretProviderClass đã có, một Pod có thể sử dụng và tham chiếu nó như sau:

```
kind: Pod
apiVersion: v1
metadata:
  name: busybox
spec:
  containers:
  - image:
    name: busybox
    volumeMounts:
    - name: secrets-api
      mountPath: "/etc/secrets/apitoken"
      readOnly: true
  volumes:
    - name: secrets-api
      csi:
        driver: secrets-store.csi.k8s.com
        readOnly: true
        volumeAttributes:
          secretProviderClass: "apitoken"
```

Khi Pod này khởi động, trình điều khiển và nhà cung cấp sẽ cố gắng truy xuất dữ liệu bí mật. Dữ liệu bí mật sẽ xuất hiện trong ổ đĩa giống như bất kỳ bí mật Kubernetes nào, giả sử việc xác thực và ủy quyền cho nhà cung cấp bên ngoài thành công.  Từ trình điều khiển Pod trên nút, bạn có thể kiểm tra nhật ký để xem lệnh được gửi đến nhà cung cấp:

```
level=info msg="provider command invoked: /etc/kubernetes/
secrets-store-csi-providers/vault/provider-vault --attributes [REDACTED]
--secrets [REDACTED] [--targetPath /var/lib/kubelet/pods/
643d7d88-fa58-4f3f-a7eb-341c0adb5a88/volumes/kubernetes.io~csi/
secrets-store-inline/mount --permission 420]"
```

Tóm lại, secret-store-csi-drive là một phương pháp đáng để mắt tới.  Theo thời gian, nếu dự án ổn định và các nhà cung cấp bắt đầu trưởng thành, chúng ta có thể thấy cách tiếp cận này trở nên phổ biến đối với những nền tảng ứng dụng xây dựng trên Kubernetes.

## Bí mật trong thế giới tuyên ngôn

Mong muốn chung của việc triển khai ứng dụng, tích hợp liên tục và phân phối liên tục là chuyển hoàn toàn sang mô hình khai báo. Đây là mô hình tương tự được sử dụng trong Kubernetes, nơi bạn khai báo trạng thái mong muốn và theo thời gian, bộ điều khiển sẽ hoạt động để điều hòa trạng thái mong muốn với trạng thái hiện tại.  Đối với các nhà phát triển ứng dụng và nhóm DevOps, những nguyện vọng này thường xuất hiện theo mẫu gọi là GitOps.  MỘT

Nguyên lý trung tâm của hầu hết các phương pháp tiếp cận GitOps là sử dụng một hoặc nhiều kho git làm nguồn thông tin chính xác cho khối lượng công việc. Khi một cam kết được nhìn thấy trên một số nhánh hoặc thẻ, nó có thể được chọn bởi các quy trình xây dựng và triển khai, thường là bên trong một cụm.  Điều này cuối cùng nhằm mục đích làm cho khối lượng công việc có sẵn có khả năng nhận lưu lượng truy cập.  Các mô hình như GitOps sẽ được trình bày chi tiết hơn trong Chương 15. Khi áp dụng cách tiếp cận mang tính khai báo thuần túy, dữ liệu bí mật sẽ tạo ra một thách thức đặc biệt. Chắc chắn bạn có thể cam kết các cấu hình cùng với mã của mình, nhưng còn thông tin xác thực và khóa được ứng dụng của bạn sử dụng thì sao? Chúng tôi có cảm giác khóa API hiển thị trong cam kết có thể khiến một số người không hài lòng. Có một số cách xung quanh vấn đề này. Tất nhiên, một là giữ dữ liệu bí mật bên ngoài mô hình khai báo này và ăn năn tội lỗi của bạn đối với các vị thần GitOps. Một cách khác là xem xét việc "niêm phong" dữ liệu bí mật của bạn, theo cách mà việc truy cập dữ liệu không tiết lộ giá trị có ý nghĩa nào, đó là điều chúng ta sẽ khám phá trong phần tiếp theo.

### Niêm phong bí mật

Làm thế nào chúng ta có thể thực sự phong ấn một bí mật? Khái niệm này không có gì mới. Sử dụng mật mã bất đối xứng, chúng tôi có thể đảm bảo cách mã hóa bí mật, chuyển chúng đến các địa điểm và không lo lắng về việc bất kỳ ai tiết lộ dữ liệu. Trong mô hình này, chúng ta có khóa mã hóa (thường là công khai) và khóa giải mã (thường là riêng tư). Ý tưởng là bất kỳ bí mật nào được tạo bởi khóa mã hóa đều không thể bị xâm phạm giá trị nếu khóa riêng tư không bị xâm phạm. Tất nhiên, chúng ta cần đảm bảo nhiều thứ để giữ an toàn trong mô hình này, chẳng hạn như chọn mật mã mà chúng ta có thể tin cậy, đảm bảo khóa riêng *luôn* an toàn và thiết lập cả chính sách khóa mã hóa và xoay vòng dữ liệu bí mật. Mô hình mà chúng ta sẽ khám phá trong các phần sắp tới là mô hình này trông như thế nào khi khóa riêng được tạo trong cụm và các nhà phát triển có thể được phân phối khóa mã hóa riêng mà họ có thể sử dụng trên dữ liệu bí mật của mình. **Sealed Secrets Controller** Bitnami-labs/sealed-secrets là một dự án nguồn mở, được sử dụng phổ biến để đạt được những gì đã được mô tả.  Tuy nhiên, nếu bạn chọn công cụ thay thế hoặc tự mình xây dựng thứ gì đó, các khái niệm chính khó có thể thay đổi đáng kể.

Thành phần chính của dự án này là bộ điều khiển bí mật kín chạy bên trong cụm. Theo mặc định, nó tạo ra các khóa cần thiết để thực hiện mã hóa và giải mã. Về phía khách hàng, các nhà phát triển sử dụng tiện ích dòng lệnh có tên kubeseal. Vì chúng ta đang sử dụng mã hóa bất đối xứng nên kubeseal chỉ cần biết về khóa chung (để mã hóa). Khi các nhà phát triển mã hóa dữ liệu của họ bằng cách sử dụng nó, họ thậm chí sẽ không thể giải mã trực tiếp các giá trị. Để bắt đầu, trước tiên chúng tôi triển khai bộ điều khiển vào cụm:

**Secrets in the Declarative World** **|** **211**

```
kubectl apply -f
https://github.com/bitnami-labs/sealed-secrets/releases/\
download/v0.9.8/controller.yaml
```

Theo mặc định, bộ điều khiển sẽ tạo khóa mã hóa và giải mã cho chúng ta. Tuy nhiên, bạn có thể mang theo chứng chỉ của riêng mình.  (Chứng chỉ) công khai và (khóa) riêng tư được lưu trữ trong Bí mật Kubernetes dưới *kube-system/sealed-secret-key*.  Bước tiếp theo là cho phép các nhà phát triển lấy lại khóa mã hóa để họ có thể bắt đầu làm việc.  Điều này *không* được thực hiện bằng cách truy cập trực tiếp vào Kubernetes Secret. Thay vào đó, bộ điều khiển hiển thị một điểm cuối có thể được sử dụng để truy xuất khóa mã hóa. Cách bạn truy cập dịch vụ này là tùy thuộc vào bạn, nhưng khách hàng cần có khả năng gọi nó bằng lệnh sau, có quy trình chi tiết trong Hình 7-8:

```
kubeseal --fetch-cert
```

![Hình](/img/p234-67.jpg)

*Hình 7-8. Kiến trúc bộ điều khiển kín-bí mật.*

Khi khóa chung được tải trong kubeseal, bạn có thể tạo CRD SealedSecret chứa dữ liệu bí mật (được mã hóa).  Những CRD này được lưu trữ trong etcd.  Bộ điều khiển bí mật kín cung cấp các bí mật bằng cách sử dụng Bí mật Kubernetes tiêu chuẩn.  Để đảm bảo dữ liệu SealedSecret được chuyển đổi thành Bí mật một cách chính xác, bạn có thể chỉ định các mẫu trong đối tượng SealedSecret.

Bạn có thể bắt đầu với Bí mật Kubernetes, giống như bất kỳ bí mật nào khác:

```
apiVersion: v1
kind: Secret
metadata:
  name: mysecret
type: Opaque
data:
  dbuser: aGVwdGlvCg==
  dbkey: YmVhcmNhbm9lCg==
```

Để “niêm phong” bí mật, bạn có thể chạy kubeseal dựa trên nó và tạo đầu ra được mã hóa ở dạng JSON:

```
kubeseal mysecret.yaml
```

```
{
  "kind": "SealedSecret",
  "apiVersion": "bitnami.com/v1alpha1",
  "metadata": {
    "name": "mysecret",
    "namespace": "default",
    "creationTimestamp": null
  },
  "spec": {
    "template": {
      "metadata": {
        "name": "mysecret",
        "namespace": "default",
        "creationTimestamp": null
      },
      "type": "Opaque"
    },
    "encryptedData": {
      "dbkey": "gCHJL+3bTRLw6vL4Gf......",
      "dbuser": "AgCHJL+3bT......"
    }
  },
  "status": {
```

```
  }
}
```

Đối tượng SealedSecret trước đó có thể được đặt ở bất cứ đâu. Miễn là khóa niêm phong do bộ điều khiển bí mật niêm phong giữ không bị xâm phạm thì dữ liệu sẽ được an toàn. Xoay đặc biệt quan trọng trong mô hình này, được đề cập trong phần tiếp theo. Sau khi áp dụng, dòng chảy và lưu trữ trông như được mô tả trong Hình 7-9.

Đối tượng Bí mật được tạo bởi bộ điều khiển bí mật kín được sở hữu bởi CRD SealedSecret tương ứng của nó:

```
ownerReferences:
- apiVersion: bitnami.com/v1alpha1
  controller: true
  kind: SealedSecret
  name: mysecret
  uid: 49ce4ab0-3b48-4c8c-8450-d3c90aceb9ee
```

**Secrets in the Declarative World** **|** **213**

![Hình](/img/p236-68.jpg)

*Hình 7-9. Sự tương tác giữa người điều khiển bí mật được niêm phong xung* *quanh việc quản lý các bí mật được niêm phong và không được niêm phong.*

Điều này có nghĩa là nếu SealedSecret bị xóa, đối tượng Secret tương ứng của nó sẽ bị thu gom rác.

### Gia hạn khóa

Nếu khóa riêng bí mật được niêm phong bị rò rỉ (có thể do cấu hình sai RBAC), mọi bí mật sẽ được coi là bị xâm phạm.  Điều đặc biệt quan trọng là khóa niêm phong phải được gia hạn theo định kỳ và bạn hiểu phạm vi của việc “gia hạn”. Hành vi mặc định là khóa này sẽ được gia hạn sau mỗi 30 ngày. Nó không thay thế các phím hiện có; thay vào đó, nó được thêm vào danh sách các khóa hiện có có khả năng giải mã dữ liệu.  Tuy nhiên, khóa mới được sử dụng cho tất cả hoạt động mã hóa mới.  Quan trọng nhất, các bí mật được niêm phong hiện có sẽ không được mã hóa lại.

Trong trường hợp chìa khóa bị rò rỉ, bạn nên:

- Xoay ngay khóa mã hóa của bạn.
- Xoay tất cả các bí mật hiện có.
- Hãy nhớ rằng chỉ mã hóa lại là chưa đủ.  Ví dụ: ai đó có thể dễ dàng truy cập lịch sử git, tìm tài sản được mã hóa cũ và sử dụng khóa bị xâm phạm trên đó. Nói chung, bạn nên có chiến lược luân chuyển và gia hạn cho mật khẩu và khóa tương ứng.

SealedSecrets sử dụng một thủ thuật trong đó Không gian tên được sử dụng trong quá trình mã hóa. Điều này cung cấp một cơ chế cách ly trong đó SealedSecret thực sự thuộc về Không gian tên mà nó được tạo trong đó và không thể di chuyển giữa chúng. Nói chung, hành vi mặc định này là an toàn nhất và chỉ nên giữ nguyên. Tuy nhiên, nó hỗ trợ các chính sách truy cập có thể định cấu hình, được đề cập trong tài liệu bí mật được niêm phong.

### Mô hình nhiều cụm

Một vấn đề quan trọng cần cân nhắc khác đối với các mô hình bí mật được niêm phong là cấu trúc liên kết triển khai liên quan đến nhiều cụm. Nhiều cấu trúc liên kết này xử lý các cụm một cách tạm thời. Trong những trường hợp như vậy, việc chạy bộ điều khiển kiểu bí mật kín có thể khó hơn vì — trừ khi bạn chia sẻ khóa riêng giữa tất cả chúng — giờ đây bạn cần lo lắng về việc có các khóa duy nhất cho mỗi cụm. Ngoài ra, điểm tương tác mà nhà phát triển phải lấy khóa mã hóa (như được mô tả trong các phần trước) đi từ một cụm đến nhiều cụm. Mặc dù không phải là một vấn đề không thể giải quyết được nhưng nó đáng để xem xét.

## Biết phạm vi!

Khi làm việc với khách hàng, chúng tôi thường hiểu lầm về những gì Seal-edSecrets giải quyết. Thông thường, có quan điểm cho rằng bạn có thể sử dụng phương pháp SealedSecret như một giải pháp thay thế cho việc mã hóa etcd hoặc điều hành một kho lưu trữ bí mật cấp doanh nghiệp như Vault.  Những mối lo ngại này  *không phải* là mục đích giải quyết của những bí mật được niêm phong! Cách tiếp cận này cho phép chúng tôi mã hóa và lưu trữ dữ liệu một cách an toàn trong kho git. Tuy nhiên, khóa riêng và các bí mật không được mã hóa *vẫn* vẫn nằm trong Kubernetes. Điều này có nghĩa là, nếu không thực hiện bất kỳ bước nào ngoài mặc định của Kubernetes Secret API, chúng sẽ tồn tại ở trạng thái không được mã hóa (ở lớp ứng dụng).  Tóm lại, hãy đảm bảo bạn biết phạm vi của giải pháp này và tất cả các giải pháp khác được đề cập trong chương này!

### Các phương pháp hay nhất về bí mật

Việc sử dụng bí mật của ứng dụng phụ thuộc rất nhiều vào ngôn ngữ và khuôn khổ đang hoạt động. Mặc dù mức độ chênh lệch cao nhưng có những phương pháp hay nhất nói chung mà chúng tôi đề xuất và khuyến khích các nhà phát triển ứng dụng xem xét. **Luôn kiểm tra tương tác bí mật** Cụm Kubernetes phải được cấu hình với tính năng kiểm tra được kích hoạt.  Kiểm tra cho phép bạn chỉ định các sự kiện xảy ra xung quanh các tài nguyên cụ thể. Điều này sẽ cho bạn biết tài nguyên được tương tác với ai và khi nào. Đối với các đột biến, nó cũng sẽ nêu chi tiết những gì đã thay đổi.  Kiểm tra các sự kiện bí mật là rất quan trọng trong việc phản ứng với các vấn đề truy cập.  Để biết chi tiết về kiểm tra, hãy xem tài liệu kiểm tra cụm.

**Best Practices for Secrets** **|** **215**

### Đừng tiết lộ bí mật

Mặc dù việc rò rỉ bí mật là điều không bao giờ mong muốn, nhưng trong môi trường Kubernetes có nhiều đối tượng thuê, điều quan trọng là phải xem xét các bí mật có thể bị rò rỉ như thế nào.  Một trường hợp phổ biến là vô tình ghi lại một bí mật. Ví dụ, chúng ta đã thấy điều này một vài lần khi các kỹ sư nền tảng xây dựng các toán tử (được đề cập trong Chương 11). Những người vận hành này thường xử lý các bí mật của hệ thống mà họ đang quản lý và có thể là các hệ thống bên ngoài mà họ cần kết nối. Trong giai đoạn phát triển, việc ghi lại dữ liệu bí mật này để gỡ lỗi là điều bình thường.  Nhật ký chuyển đến stdout/stderr và trong nhiều nền tảng dựa trên Kubernetes, được chuyển tiếp đến nền tảng phân tích nhật ký.  Điều này có nghĩa là bí mật có thể được truyền dưới dạng văn bản thuần túy qua nhiều môi trường và hệ thống. Kubernetes chủ yếu là một hệ thống khai báo.  Các nhà phát triển viết các bảng kê khai có thể dễ dàng chứa dữ liệu bí mật, đặc biệt là khi thử nghiệm. Các nhà phát triển nên làm việc thận trọng để đảm bảo rằng các bí mật được sử dụng trong khi thử nghiệm không được đưa vào kho kiểm soát nguồn.

## Thích các tập hơn các biến môi trường

Cách phổ biến nhất để truy cập các bí mật do Kubernetes cung cấp là truyền giá trị vào một hoặc nhiều biến môi trường.  Đối với hầu hết các ứng dụng, khối lượng nên được ưu tiên. Các biến môi trường có thể có nguy cơ bị rò rỉ cao hơn thông qua nhiều phương tiện khác nhau—ví dụ: lệnh echo được thực hiện trong khi kiểm tra hoặc một khung tự động loại bỏ các biến môi trường khi khởi động hoặc khi xảy ra sự cố. Điều này không có nghĩa là những mối lo ngại này vốn đã được giải quyết bằng số lượng!

Ngoài vấn đề bảo mật, lợi ích chính đối với các nhà phát triển ứng dụng là khi bí mật thay đổi, các tập sẽ tự động được cập nhật;  điều này sẽ cho phép tải lại nóng các bí mật như mã thông báo. Để thay đổi bí mật diễn ra với các biến môi trường, Pod phải được khởi động lại.

**Làm cho ứng dụng của bạn không xác định được nhà cung cấp cửa hàng bí mật** Có một số cách tiếp cận mà một ứng dụng có thể thực hiện để truy xuất và sử dụng các bí mật cần thiết của nó. Những điều này có thể bao gồm từ việc gọi một cửa hàng bí mật trong logic nghiệp vụ đến việc mong đợi một biến môi trường được đặt khi khởi động. Theo triết lý tách biệt các mối quan tâm, chúng tôi khuyên bạn nên triển khai việc sử dụng bí mật theo cách mà việc Kubernetes, Vault hay các nhà cung cấp khác đang quản lý bí mật đều không quan trọng đối với ứng dụng.  Việc đạt được điều này làm cho ứng dụng của bạn có tính di động và bất khả tri trên nền tảng, đồng thời làm giảm độ phức tạp trong tương tác ứng dụng của bạn. Độ phức tạp được giảm bớt vì để một ứng dụng truy xuất bí mật từ nhà cung cấp, nó cần phải hiểu cách nói chuyện với nhà cung cấp và có thể xác thực để liên lạc với nhà cung cấp.

Để đạt được việc triển khai không phụ thuộc vào nhà cung cấp này, các ứng dụng nên ưu tiên tải các bí mật từ các biến hoặc ổ đĩa môi trường.  Như chúng tôi đã nói trước đó, khối lượng là lý tưởng nhất. Trong mô hình này, một ứng dụng sẽ giả định sự hiện diện của các bí mật trong một hoặc nhiều tập. Vì các ổ đĩa có thể được cập nhật động (không cần khởi động lại Pod), ứng dụng có thể xem hệ thống tệp nếu muốn tải lại các bí mật. Bằng cách sử dụng từ hệ thống tệp cục bộ của vùng chứa, việc cửa hàng hỗ trợ là Kubernetes hay cách khác không thành vấn đề.

Một số khung ứng dụng, chẳng hạn như Spring, bao gồm các thư viện để giao tiếp trực tiếp với máy chủ API cũng như tự động đưa các bí mật và cấu hình vào. Mặc dù những tiện ích này thuận tiện nhưng hãy xem xét các điểm vừa thảo luận để xác định phương pháp tiếp cận nào mang lại giá trị cao nhất cho ứng dụng của bạn.

## Tóm tắt

Trong chương này, chúng ta đã khám phá Kubernetes Secret API, các cách tương tác với bí mật, phương tiện lưu trữ bí mật, cách niêm phong bí mật và một số phương pháp hay nhất.  Với kiến thức này, điều quan trọng là chúng ta phải xem xét mức độ chuyên sâu mà chúng ta muốn bảo vệ, từ đó xác định cách ưu tiên giải quyết cho từng lớp.

