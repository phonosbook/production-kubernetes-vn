---
title: "CHAPTER 5 Pod Networking"
---

# CHAPTER 5 Pod Networking

Kể từ những ngày đầu của mạng, chúng ta đã quan tâm đến việc làm thế nào để tạo điều kiện thuận lợi cho việc giao tiếp giữa các máy chủ. Những mối quan tâm này bao gồm các máy chủ có địa chỉ duy nhất, định tuyến các gói trên mạng và truyền bá các tuyến đường đã biết. Trong hơn một thập kỷ, các mạng được xác định bằng phần mềm (SDN) đã chứng kiến sự tăng trưởng nhanh chóng bằng cách giải quyết những mối lo ngại này trong môi trường ngày càng năng động của chúng ta. Cho dù đó là trong trung tâm dữ liệu của bạn với VMware NSX hay trên đám mây với Amazon VPC, bạn đều có thể là người tiêu dùng SDN.

Trong Kubernetes, những nguyên tắc và mong muốn này được giữ vững. Mặc dù đơn vị của chúng tôi chuyển từ máy chủ sang Pod, nhưng chúng tôi cần đảm bảo có khả năng định địa chỉ và định tuyến khối lượng công việc của mình. Ngoài ra, do các Pod đang chạy dưới dạng phần mềm trên máy chủ của chúng tôi nên chúng tôi thường thiết lập các mạng hoàn toàn được xác định bằng phần mềm. Chương này sẽ tìm hiểu khái niệm về mạng Pod. Chúng ta sẽ bắt đầu bằng cách đề cập đến một số khái niệm mạng quan trọng cần được hiểu và xem xét trước khi triển khai mạng Pod. Sau đó, chúng tôi sẽ đề cập đến Giao diện mạng container (CNI), cho phép bạn lựa chọn triển khai mạng dựa trên yêu cầu mạng của mình. Cuối cùng, chúng tôi sẽ kiểm tra các plugin phổ biến, chẳng hạn như Calico và Cilium, trong hệ sinh thái để làm cho sự cân bằng cụ thể hơn. Cuối cùng, bạn sẽ được trang bị tốt hơn để đưa ra quyết định về giải pháp mạng và cấu hình phù hợp cho nền tảng ứng dụng của mình.

Bản thân mạng lưới là một chủ đề rộng lớn. Mục đích của chúng tôi là cung cấp cho bạn vừa đủ để đưa ra quyết định sáng suốt trên mạng Pod của bạn.  Nếu nền tảng của bạn không liên quan đến mạng, chúng tôi thực sự khuyên bạn nên xem xét các khái niệm này với nhóm mạng của mình.  Kubernetes không phủ nhận sự cần thiết phải có chuyên môn về mạng trong tổ chức của bạn!

### Cân nhắc về việc kết nối mạng

Trước khi đi sâu vào chi tiết triển khai trên mạng Pod, chúng ta nên bắt đầu với một số lĩnh vực chính cần xem xét. Những lĩnh vực này bao gồm:

- Quản lý địa chỉ IP (IPAM)
- Giao thức định tuyến
- Đóng gói và đào hầm
- Workload routability
- IPv4 và IPv6 • Lưu lượng khối lượng công việc được mã hóa
- Chính sách mạng

Với sự hiểu biết về các lĩnh vực này, bạn có thể bắt đầu đưa ra quyết định về giải pháp mạng phù hợp cho nền tảng của mình.

## Quản lý địa chỉ IP

Để liên lạc đến và đi từ Pod, chúng ta phải đảm bảo chúng có địa chỉ duy nhất. Trong Kubernetes, mỗi Pod nhận được một IP. Các IP này có thể nằm bên trong cụm hoặc có thể định tuyến bên ngoài.  Mỗi Pod có địa chỉ riêng giúp đơn giản hóa mô hình kết nối mạng, vì chúng ta không phải lo lắng về việc xung đột cổng trên các IP dùng chung. Tuy nhiên, mô hình IP-per-Pod này cũng có những thách thức riêng.

Pods tốt nhất được coi là phù du. Cụ thể, chúng có xu hướng bị khởi động lại hoặc lên lịch lại dựa trên nhu cầu của cụm hoặc lỗi hệ thống.  Điều này yêu cầu việc phân bổ IP phải được thực hiện nhanh chóng và việc quản lý nhóm IP của cụm phải hiệu quả. Việc quản lý này thường được gọi là IPAM và không phải chỉ có ở Kubernetes. Khi đi sâu hơn vào các phương pháp tiếp cận mạng container, chúng ta sẽ khám phá nhiều cách khác nhau để triển khai IPAM.

Kỳ vọng phù du này về IP của khối lượng công việc gây ra sự cố ở một số khối lượng công việc cũ, chẳng hạn như khối lượng công việc tự ghim vào một IP cụ thể và mong đợi nó vẫn ở trạng thái tĩnh. Tùy thuộc vào việc triển khai mạng container (được đề cập ở phần sau của chương này), bạn có thể dự trữ rõ ràng IP cho khối lượng công việc cụ thể.  Tuy nhiên, chúng tôi khuyên bạn không nên sử dụng mô hình này trừ khi cần thiết. Có nhiều cơ chế khám phá dịch vụ hoặc DNS có khả năng mà khối lượng công việc có thể tận dụng để khắc phục vấn đề này một cách thích hợp. Xem lại Chương 6 để biết ví dụ.

IPAM được triển khai dựa trên sự lựa chọn của bạn về plug-in CNI.  Có một số điểm tương đồng trong các plug-in này liên quan đến Pod IPAM.  Đầu tiên, khi các cụm được tạo, Định tuyến liên miền không phân loại (CIDR) của mạng Pod có thể được chỉ định. Cách thiết lập sẽ khác nhau tùy thuộc vào cách bạn khởi động Kubernetes. Trong trường hợp `kubeadm`, cờ có thể được chuyển như sau:

```
kubeadm init --pod-network-cidr 10.30.0.0/16
```

Trên thực tế, điều này sẽ đặt cờ `--cluster-cidr` trên trình quản lý bộ điều khiển kube.  Kubernetes sau đó sẽ phân bổ một đoạn cluster-cidr này cho mỗi nút.  Theo mặc định, mỗi nút được phân bổ `/24`.  Tuy nhiên, điều này có thể được kiểm soát bằng cách đặt cờ `--node-cidr-` `mask-size-ipv4` và/hoặc `--node-cidr-mask-size-ipv6` trên trình quản lý bộ điều khiển kube. Một đối tượng Node có tính năng phân bổ này như sau:

```
apiVersion: v1
kind: Node
metadata:
  labels:
    kubernetes.io/arch: amd64
    kubernetes.io/hostname: test
    kubernetes.io/os: linux
    manager: kubeadm
  name: master-0
spec:
  podCIDR: 10.30.0.0/24
  podCIDRs:
  - 10.30.0.0/24
```

Trường này tồn tại để tương thích.  `podCIDRs` sau đó được giới thiệu dưới dạng một mảng để hỗ trợ ngăn xếp kép (IPv4 và IPv6 CIDR) trên một nút duy nhất.

Dải IP được gán cho nút này là 10.30.0.0 - 10.30.0.255.  Đây là 254 địa chỉ cho Pod, trong số 65.534 địa chỉ có sẵn trong CIDR cụm 10.30.0.0/16.

Việc các giá trị này có được sử dụng trong IPAM hay không là tùy thuộc vào trình cắm CNI. Ví dụ: Calico phát hiện và tôn trọng cài đặt này, trong khi Cilium cung cấp tùy chọn quản lý nhóm IP độc lập với Kubernetes (mặc định) hoặc tôn trọng các phân bổ này. Trong hầu hết các triển khai CNI, điều quan trọng là lựa chọn CIDR của bạn *không* trùng lặp với mạng máy chủ/nút của cụm. Tuy nhiên, giả sử mạng Pod của bạn vẫn nằm trong cụm, CIDR được chọn có thể trùng lặp với không gian mạng bên ngoài cụm. Hình 5-1 thể hiện mối quan hệ của các không gian IP khác nhau này và các ví dụ về phân bổ.

**Networking Considerations** **|** **103**

Bạn nên đặt Pod CIDR của cụm lớn đến mức nào thường là sản phẩm của mô hình mạng của bạn.  Trong hầu hết các triển khai, mạng Pod hoàn toàn nằm bên trong cụm. Do đó, Pod CIDR có thể rất lớn để phù hợp với quy mô trong tương lai.  Khi Pod CIDR có thể định tuyến tới mạng lớn hơn, do đó tiêu tốn không gian địa chỉ, bạn có thể phải cân nhắc cẩn thận hơn. Nhân số lượng Pod trên mỗi nút với số lượng nút cuối cùng của bạn có thể cho bạn ước tính sơ bộ. Số lượng Pod trên mỗi nút có thể được cấu hình trên kubelet, nhưng theo mặc định là 110.

![Hình](/img/p126-29.jpg)

*Hình 5-1. Không gian IP và phân bổ IP của mạng máy chủ, mạng Pod và mỗi CIDR* *cục bộ \[máy chủ\].*

### Giao thức định tuyến

Sau khi các Pod được giải quyết, chúng ta cần đảm bảo rằng các tuyến đường đến và đi từ chúng đều được hiểu rõ.  Đây là nơi các giao thức định tuyến phát huy tác dụng. Các giao thức định tuyến có thể được coi là những cách khác nhau để truyền bá các tuyến đường đến và đi từ các địa điểm.  Việc giới thiệu giao thức định tuyến thường cho phép định tuyến động, tương ứng với việc định cấu hình các tuyến tĩnh. Trong Kubernetes, việc hiểu vô số tuyến đường trở nên quan trọng khi không tận dụng tính năng đóng gói (được đề cập trong phần tiếp theo), vì mạng thường không biết cách định tuyến IP khối lượng công việc.

Giao thức cổng biên (BGP) là một trong những giao thức được sử dụng phổ biến nhất để phân phối các tuyến khối lượng công việc.  Nó được sử dụng trong các dự án như Calico và Kube-Router.  BGP không chỉ cho phép giao tiếp các tuyến khối lượng công việc trong cụm mà các bộ định tuyến nội bộ của nó cũng có thể được ngang hàng với các bộ định tuyến bên ngoài. Làm như vậy có thể làm cho các kết cấu mạng bên ngoài biết cách định tuyến đến các IP Pod. Trong các triển khai như Calico, daemon BGP được chạy như một phần của Calico Pod. Pod này chạy trên mọi máy chủ. Khi các tuyến đến khối lượng công việc được biết đến, Calico Pod sẽ sửa đổi bảng định tuyến kernel để bao gồm các tuyến đến từng khối lượng công việc tiềm năng. Điều này cung cấp khả năng định tuyến riêng thông qua IP khối lượng công việc, có thể hoạt động đặc biệt tốt khi chạy trong cùng phân đoạn L2. Hình 5-2 thể hiện hành vi này.

![Hình](/img/p127-30.jpg)

*Hình 5-2. Các* `calico-pod` *chia sẻ các tuyến thông qua BGP ngang hàng của nó.* *Sau đó, bảng định tuyến kernel sẽ được lập trình tương ứng.*

Việc tạo các IP Pod có thể định tuyến đến các mạng lớn hơn thoạt nhìn có vẻ hấp dẫn nhưng cần được xem xét cẩn thận.  Xem “Khả năng định tuyến khối lượng công việc” trên trang 108 để biết thêm chi tiết.

**Networking Considerations** **|** **105**

Trong nhiều môi trường, không thể định tuyến riêng tới IP khối lượng công việc. Ngoài ra, các giao thức định tuyến như BGP có thể không tích hợp được với mạng cơ bản; đó là trường hợp chạy trong mạng của nhà cung cấp đám mây. Ví dụ: hãy xem xét việc triển khai CNI trong đó chúng tôi muốn hỗ trợ các tuyến đường chia sẻ và định tuyến gốc thông qua BGP. Trong môi trường AWS, việc này có thể không thành công vì hai lý do: *Đã bật kiểm tra Nguồn/Đích* Điều này đảm bảo rằng các gói tin đến máy chủ có đích đến (và IP nguồn) của máy chủ đích.  Nếu không khớp thì gói tin sẽ bị loại bỏ.  Cài đặt này có thể bị vô hiệu hóa.

*Gói cần đi qua mạng con* Nếu gói cần rời khỏi mạng con, IP đích sẽ được đánh giá bởi bộ định tuyến AWS cơ bản. Khi có IP Pod, nó sẽ không thể định tuyến.

Trong những tình huống này, chúng tôi xem xét các giao thức đường hầm.

### Đóng gói và tạo đường hầm

Các giao thức đường hầm cung cấp cho bạn khả năng chạy mạng Pod của mình theo cách mà mạng cơ bản hầu như không biết. Điều này đạt được bằng cách sử dụng đóng gói. Đúng như tên gọi, đóng gói bao gồm việc đặt một gói (gói bên trong) bên trong một gói khác (gói bên ngoài). Các trường src IP và dst IP của gói bên trong sẽ tham chiếu IP khối lượng công việc (Pod), trong khi các trường src IP và dst IP của gói bên ngoài sẽ tham chiếu IP máy chủ/nút.  Khi gói rời khỏi một nút, nó sẽ xuất hiện trên mạng cơ bản dưới dạng bất kỳ gói nào khác do dữ liệu dành riêng cho khối lượng công việc nằm trong tải trọng. Có nhiều giao thức đường hầm khác nhau như VXLAN, Geneve và GRE. Trong Kuberntes, VXLAN đã trở thành một trong những phương pháp được sử dụng phổ biến nhất bởi các plug-in mạng. Hình 5-3 minh họa một gói được đóng gói truyền qua VXLAN.

Như bạn có thể thấy, VXLAN đặt toàn bộ khung Ethernet bên trong gói UDP.  Về cơ bản, điều này cung cấp cho bạn mạng lớp 2 được ảo hóa hoàn toàn, thường được gọi là mạng lớp phủ. Mạng bên dưới lớp phủ, được gọi là mạng lớp phủ, không liên quan đến lớp phủ.  Đây là một trong những lợi ích chính của các giao thức đường hầm.

![Hình](/img/p129-31.jpg)

*Hình 5-3. Đóng gói VXLAN được sử dụng để di chuyển gói bên trong, cho khối* *lượng công việc, trên các máy chủ. Mạng chỉ quan tâm đến gói bên ngoài nên* *không cần biết gì về IP khối lượng công việc và tuyến đường của chúng.*

Thông thường, bạn chọn có sử dụng giao thức đường hầm hay không dựa trên yêu cầu/khả năng của môi trường của bạn. Đóng gói có lợi ích khi hoạt động trong nhiều tình huống vì lớp phủ được trừu tượng hóa khỏi mạng lớp phủ.  Tuy nhiên, phương pháp này đi kèm với một số nhược điểm chính:

*Giao thông có thể khó hiểu và khó khắc phục hơn* Các gói trong gói có thể tạo ra sự phức tạp hơn khi khắc phục sự cố mạng.

*Việc đóng gói/giải đóng gói sẽ phát sinh chi phí xử lý* Khi một gói rời khỏi máy chủ, nó phải được đóng gói và khi đi vào máy chủ, nó phải được giải mã. Mặc dù có thể nhỏ nhưng điều này sẽ tăng thêm chi phí liên quan đến định tuyến gốc.

*Gói sẽ lớn hơn* Do được nhúng các gói nên chúng sẽ lớn hơn khi truyền qua dây. Điều này có thể yêu cầu điều chỉnh đơn vị truyền tải tối đa (MTU) để đảm bảo chúng phù hợp với mạng.

**Networking Considerations** **|** **107**

## Workload Routability

Trong hầu hết các cụm, mạng Pod nằm bên trong cụm.  Điều này có nghĩa là các Pod có thể giao tiếp trực tiếp với nhau, nhưng các máy khách bên ngoài không thể tiếp cận trực tiếp các IP Pod. Coi IP của Pod chỉ là phù du, nên việc giao tiếp trực tiếp với IP của Pod thường là một phương pháp không tốt. Nên dựa vào cơ chế khám phá dịch vụ hoặc cân bằng tải để trừu tượng hóa IP cơ bản. Một lợi ích to lớn đối với mạng Pod nội bộ là nó *không* chiếm không gian địa chỉ quý giá trong tổ chức của bạn. Nhiều tổ chức quản lý không gian địa chỉ để đảm bảo địa chỉ duy nhất trong công ty. Do đó, bạn chắc chắn sẽ có cái nhìn khó chịu khi yêu cầu một khoảng trống `/16` (65.536 IP) cho mỗi cụm Kubernetes mà bạn khởi động!

Khi Pod không thể định tuyến trực tiếp, chúng tôi có một số mẫu để tạo điều kiện thuận lợi cho lưu lượng truy cập bên ngoài đến IP Pod.  Thông thường, chúng tôi sẽ hiển thị bộ điều khiển Ingress trên mạng máy chủ của một tập hợp con các nút chuyên dụng. Sau đó, khi gói đi vào proxy của bộ điều khiển Ingress, nó có thể định tuyến trực tiếp đến IP Pod vì nó tham gia vào mạng Pod. Một số nhà cung cấp đám mây thậm chí còn tích hợp bộ cân bằng tải (bên ngoài) để tự động kết nối tất cả những thứ này lại với nhau. Chúng ta khám phá nhiều mô hình xâm nhập khác nhau và sự cân bằng của chúng trong Chương 6. Đôi khi, các yêu cầu bắt buộc các Pod phải có khả năng định tuyến tới mạng lớn hơn. Có hai phương tiện chính để thực hiện điều này.  Đầu tiên là sử dụng một plug-in mạng tích hợp trực tiếp với mạng cơ bản.  Ví dụ: VPC CNI của AWS gắn nhiều IP phụ vào mỗi nút và phân bổ chúng vào các Pod. Điều này làm cho mỗi Pod có thể định tuyến giống như máy chủ EC2. Nhược điểm chính của mô hình này là nó sẽ tiêu thụ IP trong mạng con/VPC của bạn. Tùy chọn thứ hai là truyền các tuyến đến Pod thông qua giao thức định tuyến chẳng hạn như BGP, như được mô tả trong “Giao thức định tuyến” trên trang 104. Một số plugin sử dụng BGP thậm chí sẽ cho phép bạn tạo một tập hợp con của mạng Pod có thể định tuyến, thay vì phải hiển thị toàn bộ không gian IP.

Tránh làm cho mạng Pod của bạn có thể định tuyến được từ bên ngoài trừ khi thực sự cần thiết. Chúng tôi thường thấy các ứng dụng cũ thúc đẩy mong muốn có các Pod có thể định tuyến.  Ví dụ: hãy xem xét khối lượng công việc dựa trên TCP trong đó máy khách phải được ghim vào cùng một chương trình phụ trợ. Thông thường, chúng tôi khuyên bạn nên cập nhật (các) ứng dụng để phù hợp với mô hình mạng container bằng cách sử dụng khám phá dịch vụ và có thể tái kiến trúc phần phụ trợ để không yêu cầu mối quan hệ giữa máy khách và máy chủ (khi có thể). Mặc dù việc hiển thị mạng Pod có vẻ giống như một giải pháp đơn giản, nhưng làm như vậy sẽ phải trả giá bằng việc ngốn không gian IP và có khả năng khiến IPAM và cấu hình truyền tuyến đường trở nên phức tạp hơn.

### IPv4 và IPv6

Phần lớn các cụm ngày nay chỉ chạy IPv4. Tuy nhiên, chúng tôi nhận thấy mong muốn chạy các cụm mạng IPv6 ở một số máy khách nhất định như công ty viễn thông nơi khả năng định địa chỉ của nhiều khối lượng công việc là rất quan trọng. Kubernetes hỗ trợ IPv6 thông qua ngăn xếp kép kể từ `1.16`. Tại thời điểm viết bài này, ngăn xếp kép là một tính năng alpha. Ngăn xếp kép cho phép bạn định cấu hình không gian địa chỉ IPv4 và IPv6 trong cụm của mình. Nếu trường hợp sử dụng của bạn yêu cầu IPv6, nó có thể dễ dàng được kích hoạt nhưng cần có một số thành phần để sắp xếp:

- Khi vẫn ở giai đoạn alpha, cổng tính năng phải được bật trên kube-apiserver và kubelet.
- Tất cả kube-apiserver, kube-controller-manager và kube-proxy đều yêu cầu cấu hình bổ sung để chỉ định không gian IPv4 và IPv6.
- Bạn phải sử dụng plug-in CNI hỗ trợ IPv6, chẳng hạn như Calico hoặc Cilium.

Với PR thay đổi vị trí, bạn sẽ thấy hai phân bổ CIDR trên mỗi Nod e object:

```
spec:
  podCIDR: 10.30.0.0/24
  podCIDRs:
  - 10.30.0.0/24
  - 2002:1:1::/96
```

IPAM của plug-in CNI chịu trách nhiệm xác định xem IPv4, IPv6 hay cả hai được gán cho mỗi Pod.

### Lưu lượng công việc được mã hóa

Lưu lượng Pod-to-Pod hiếm khi (nếu có) được mã hóa theo mặc định.  Điều này có nghĩa là các gói được gửi qua đường truyền không được mã hóa, chẳng hạn như TLS, có thể bị đánh cắp dưới dạng văn bản thuần túy. Nhiều plug-in mạng hỗ trợ mã hóa lưu lượng qua dây. Ví dụ: Antrea hỗ trợ mã hóa bằng IPsec khi sử dụng đường hầm GRE. Calico có thể mã hóa lưu lượng truy cập bằng cách chạm vào cài đặt WireGuard của nút. Việc kích hoạt mã hóa có vẻ như là điều hiển nhiên. Tuy nhiên, có những sự đánh đổi cần được xem xét.  Chúng tôi khuyên bạn nên nói chuyện với nhóm mạng của mình để hiểu cách xử lý lưu lượng truy cập từ máy chủ đến máy chủ hiện nay. Dữ liệu có được mã hóa khi di chuyển giữa các máy chủ trong trung tâm dữ liệu của bạn không? Ngoài ra, những cơ chế mã hóa nào khác có thể được áp dụng? Ví dụ: có phải mọi dịch vụ đều nói chuyện qua TLS không?  Bạn có định tận dụng mạng lưới dịch vụ trong đó proxy khối lượng công việc tận dụng mTLS không? Nếu vậy, việc mã hóa ở proxy dịch vụ và lớp CNI có cần thiết không? Mặc dù mã hóa sẽ tăng độ sâu phòng thủ nhưng nó cũng sẽ tăng thêm độ phức tạp cho việc quản lý và khắc phục sự cố mạng. Quan trọng nhất, việc cần mã hóa và giải mã các gói sẽ ảnh hưởng đến hiệu suất, do đó làm giảm thông lượng tiềm năng của bạn.

**Networking Considerations** **|** **109**

### Chính sách mạng

Sau khi mạng Pod được kết nối, bước hợp lý tiếp theo là xem xét cách thiết lập chính sách mạng. Chính sách mạng tương tự như các quy tắc tường lửa hoặc nhóm bảo mật, nơi chúng ta có thể xác định lưu lượng truy cập vào và ra nào được phép. Kubernetes cung cấp API chính sách mạng, như một phần của API mạng cốt lõi. Bất kỳ cụm nào cũng có thể được thêm chính sách vào đó.  Tuy nhiên, nhiệm vụ của nhà cung cấp CNI là phải  *thực hiện* chính sách này.  Điều này có nghĩa là một cụm chạy nhà cung cấp CNI không hỗ trợ NetworkPolicy, chẳng hạn như flannel, sẽ chấp nhận các đối tượng NetworkPolicy nhưng không hành động theo chúng. Ngày nay, hầu hết CNI đều có một số mức hỗ trợ cho NetworkPolicy. Những plugin không thường có thể được sử dụng cùng với các plugin như Calico, trong đó plugin chạy ở chế độ chỉ cung cấp khả năng thực thi chính sách.

NetworkPolicy có sẵn bên trong Kubernetes sẽ bổ sung thêm một lớp khác nơi có thể quản lý các quy tắc kiểu tường lửa. Ví dụ: nhiều mạng cung cấp các quy tắc cấp mạng con hoặc cấp máy chủ có sẵn thông qua tường lửa phân tán hoặc cơ chế nhóm bảo mật. Mặc dù tốt nhưng thường thì các giải pháp hiện có này không có khả năng hiển thị trong mạng Pod. Điều này ngăn cản mức độ chi tiết có thể mong muốn khi thiết lập các quy tắc cho giao tiếp khối lượng công việc dựa trên Pod. Một khía cạnh hấp dẫn khác của Chính sách mạng Kubernetes là, giống như hầu hết các đối tượng chúng ta xử lý trong Kubernetes, nó được xác định một cách khai báo và chúng tôi nghĩ rằng nó dễ quản lý hơn nhiều so với hầu hết các giải pháp quản lý tường lửa! Vì những lý do này, chúng tôi thường khuyên bạn nên xem xét triển khai chính sách mạng ở cấp Kubernetes thay vì cố gắng làm cho các giải pháp tường lửa hiện có phù hợp với mô hình mới này. Điều này không có nghĩa là bạn nên loại bỏ (các) giải pháp tường lửa giữa máy chủ với máy chủ hiện có của mình. Hơn nữa, hãy để Kubernetes xử lý chính sách khối lượng công việc nội bộ.

Nếu bạn chọn sử dụng NetworkPolicy, điều quan trọng cần lưu ý là các chính sách này *có phạm vi không gian tên*.  Theo mặc định, khi không có đối tượng NetworkPolicy, Kubernetes cho phép tất cả giao tiếp đến và đi từ khối lượng công việc.  Khi đặt chính sách, bạn có thể chọn khối lượng công việc mà chính sách áp dụng.  Khi có mặt, hành vi mặc định sẽ đảo ngược và mọi lưu lượng truy cập vào và ra không được chính sách cho phép sẽ bị chặn. Điều này có nghĩa là API Kubernetes NetworkPolicy chỉ chỉ định lưu lượng truy cập nào được phép. Ngoài ra, chính sách trong Không gian tên có tính chất bổ sung. Hãy xem xét đối tượng NetworkPolicy sau đây để định cấu hình các quy tắc vào và ra:

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: team-netpol
  namespace: org-1
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
  ingress:
```

```
  - from:
    - ipBlock:
      cidr: 10.40.0.0/24
    ports:
    - protocol: TCP
      port: 80
  egress:
  - to:
    ports:
    - protocol: UDP
      port: 53
  - to:
    - namespaceSelector:
        matchLabels:
          name: org-2
    - podSelector:
        matchLabels:
          app: team-b
    ports:
    - protocol: TCP
      port: 80
```

Khoảng trống `podSelector` ngụ ý chính sách này áp dụng cho tất cả các Pod trong Không gian tên này. Ngoài ra, bạn có thể so khớp với nhãn.

Quy tắc xâm nhập này cho phép lưu lượng truy cập từ các nguồn có IP trong phạm vi 10.40.0.0/24, khi giao thức là TCP và cổng là 80.

Quy tắc đầu ra này cho phép lưu lượng DNS từ khối lượng công việc.

Quy tắc đầu ra này giới hạn việc gửi lưu lượng truy cập đến các gói dành cho khối lượng công việc trong `org-2` Không gian tên có nhãn `team-b`. Ngoài ra, giao thức phải là TCP và cổng đích là 80.

Theo thời gian, chúng tôi nhận thấy API NetworkPolicy bị giới hạn ở một số trường hợp sử dụng nhất định. Một số mong muốn phổ biến bao gồm:

- Đánh giá tình trạng phức tạp
- Độ phân giải IP dựa trên bản ghi DNS
- Quy tắc L7 (máy chủ, đường dẫn, v.v.)
- Chính sách trên toàn cụm, cho phép áp dụng các quy tắc toàn cầu thay vì phải sao chép chúng trong mọi Không gian tên.

Để đáp ứng những mong muốn này, một số plug-in CNI cung cấp các API chính sách của riêng chúng, có khả năng cao hơn. Sự đánh đổi chính đối với việc sử dụng API dành riêng cho nhà cung cấp là các quy tắc của bạn không còn khả dụng trên các plugin nữa.  Chúng ta sẽ khám phá các ví dụ về những điều này khi đề cập đến Calico và Cilium ở phần sau của chương.

**Networking Considerations** **|** **111**

### Tóm tắt: Những cân nhắc về mạng lưới

Trong các phần trước, chúng tôi đã đề cập đến những cân nhắc quan trọng về mạng lưới sẽ cho phép bạn đưa ra quyết định sáng suốt về chiến lược mạng lưới Pod của mình. Trước khi đi sâu vào CNI và plug-in, hãy tóm tắt lại một số lĩnh vực chính cần xem xét:

- Pod CIDR của bạn nên lớn đến mức nào trên mỗi cụm?
- Mạng cơ sở của bạn đặt ra những hạn chế mạng nào đối với mạng Pod trong tương lai của bạn?
- Nếu sử dụng dịch vụ do Kubernetes quản lý hoặc nhà cung cấp thì (các) plug-in mạng nào được hỗ trợ?
- Các giao thức định tuyến như BGP có được hỗ trợ trong cơ sở hạ tầng của bạn không?
- Các gói không được đóng gói (gốc) có thể được định tuyến qua mạng không?
- Việc sử dụng giao thức đường hầm (đóng gói) có cần thiết hay cần thiết không?
- Bạn có cần hỗ trợ các Pod có thể định tuyến (bên ngoài) không?

• Việc chạy IPv6 có phải là yêu cầu bắt buộc đối với khối lượng công việc của bạn không?

- Bạn mong đợi thực thi chính sách mạng hoặc quy tắc tường lửa ở (những) cấp độ nào?
- Mạng Pod của bạn có cần mã hóa lưu lượng trên dây không?

Khi đã có câu trả lời cho những câu hỏi này, bạn đã sẵn sàng để bắt đầu tìm hiểu về điều gì cho phép bạn sử dụng công nghệ chính xác để giải quyết những vấn đề này, Giao diện Mạng Container (CNI).

## Giao diện mạng container (CNI)

Tất cả những cân nhắc được thảo luận cho đến nay đều cho thấy rõ rằng các trường hợp sử dụng khác nhau đảm bảo các giải pháp mạng container khác nhau.  Trong những ngày đầu của Kubernetes, hầu hết các cụm đều chạy một plug-in mạng có tên là flannel. Theo thời gian, các giải pháp như Calico và những giải pháp khác đã trở nên phổ biến.  Những plug-in mới này mang đến những cách tiếp cận khác nhau để tạo và chạy mạng. Điều này đã thúc đẩy việc tạo ra một tiêu chuẩn về cách các hệ thống như Kubernetes có thể yêu cầu tài nguyên mạng cho khối lượng công việc của nó. Tiêu chuẩn này được gọi là Giao diện mạng container (CNI). Ngày nay, tất cả các tùy chọn kết nối mạng tương thích với Kubernetes đều tuân theo giao diện này. Tương tự như Giao diện lưu trữ vùng chứa (CSI) và Giao diện thời gian chạy vùng chứa (CRI), điều này mang lại cho chúng tôi sự linh hoạt trong ngăn xếp mạng của nền tảng ứng dụng của chúng tôi.

Đặc tả CNI xác định một số thao tác chính:

```
ADD
```

Thêm vùng chứa vào mạng và phản hồi với (các) giao diện, IP được liên kết, v.v.

```
DELETE
```

Xóa vùng chứa khỏi mạng và giải phóng tất cả tài nguyên liên quan.

```
CHECK
```

Xác minh mạng của vùng chứa được thiết lập đúng cách và phản hồi lỗi nếu có sự cố.

```
VERSION
```

Trả về (các) phiên bản CNI được plug-in hỗ trợ.

Chức năng này được triển khai ở dạng nhị phân được cài đặt trên máy chủ. Kube-let sẽ giao tiếp với mã nhị phân CNI thích hợp dựa trên cấu hình mà nó mong đợi trên máy chủ. Một ví dụ về tệp cấu hình này như sau:

```
{
  "cniVersion": "0.4.0",
  "name": "dbnet",
  "type": "bridge",
  "bridge": "cni0",
  "args": {
    "labels" : {
        "appVersion" : "1.0"
    }
  },
  "ipam": {
    "type": "host-local",
    "subnet": "10.1.0.0/16",
    "gateway": "10.1.0.1"
  }
}
```

Phiên bản CNI (thông số kỹ thuật) mà plug-in này dự kiến sẽ thảo luận. Trình

điều khiển CNI (nhị phân) để gửi yêu cầu thiết lập mạng tới. Trình điều khiển

IPAM sẽ sử dụng, được chỉ định khi trình cắm CNI không xử lý IPAM.

Nhiều cấu hình CNI có thể tồn tại trong thư mục CNI  *conf*. Chúng được đánh giá theo từ điển và cấu hình đầu tiên sẽ được sử dụng.

Cùng với cấu hình CNI và nhị phân CNI, hầu hết các plugin đều chạy Pod trên mỗi máy chủ để xử lý các mối lo ngại ngoài tệp đính kèm giao diện và IPAM.  Điều này bao gồm các trách nhiệm như truyền bá tuyến đường và lập trình chính sách mạng.

**The Container Networking Interface (CNI)** **|** **113**

## Cài đặt CNI

Trình điều khiển CNI phải được cài đặt trên mọi nút tham gia mạng Pod. Ngoài ra, cấu hình CNI phải được thiết lập. Quá trình cài đặt thường được xử lý khi bạn triển khai trình cắm thêm CNI.  Ví dụ: khi triển khai Cilium, một DaemonSet được tạo, đặt một `cilium` Pod trên mỗi nút. Pod này có lệnh PostStart chạy tập lệnh cài sẵn *install-cni.sh*.  Tập lệnh này sẽ bắt đầu bằng cách cài đặt hai trình điều khiển.  Đầu tiên nó sẽ cài đặt trình điều khiển loopback để hỗ trợ giao diện `lo`.  Sau đó nó sẽ cài đặt trình điều khiển `cilium`.  Kịch bản lệnh thực thi về mặt khái niệm như sau (ví dụ đã được đơn giản hóa rất nhiều để ngắn gọn):

```
# Install CNI drivers to host
```

```
# Install the CNI loopback driver; allow failure
cp /cni/loopback /opt/cin/bin/ || true
```

```
# install the cilium driver
cp /opt/cni/bin/cilium-cni /opt/cni/bin/
```

Sau khi cài đặt, kubelet vẫn cần biết nên sử dụng driver nào.  Nó sẽ tìm trong */etc/cni/net.d/* (có thể định cấu hình qua cờ) để tìm cấu hình CNI.  Tập lệnh *install-cni.sh* tương tự thêm phần này như sau:

```
cat > /etc/cni/net.d/05-cilium.conf <<EOF
{
  "cniVersion": "0.3.1",
  "name": "cilium",
  "type": "cilium-cni",
  "enable-debug": ${ENABLE_DEBUG}
}
EOF
```

Để minh họa thứ tự hoạt động này, chúng ta hãy xem một cụm nút đơn mới được khởi động. Cụm này đã được khởi động bằng cách sử dụng `kubeadm`. Kiểm tra tất cả các Pod cho thấy `core-dns` Pod không chạy:

```
NAMESPACE     NAME                           READY   STATUS    RESTARTS   AGE
kube-system   coredns-f9fd979d6-26lfr        0/1     Pending   0          3m14s
kube-system   coredns-f9fd979d6-zqzft        0/1     Pending   0          3m14s
kube-system   etcd-test                      1/1     Running   0          3m26s
kube-system   kube-apiserver-test            1/1     Running   0          3m26s
kube-system   kube-controller-manager-test   1/1     Running   0          3m26s
kube-system   kube-proxy-xhh2p               1/1     Running   0          3m14s
kube-system   kube-scheduler-test            1/1     Running   0          3m26s
```

Sau khi kiểm tra nhật ký kubelet trên máy chủ được lên lịch chạy `core-dns`, có thể thấy rõ rằng việc thiếu cấu hình CNI đang khiến thời gian chạy vùng chứa không khởi động Pod:

Trường hợp DNS không khởi động này là một trong những dấu hiệu phổ biến nhất về các vấn đề về CNI sau quá trình khởi động cụm. Một triệu chứng khác là các nút báo cáo trạng thái `NotReady`.

```
# journalctl -f -u kubelet
```

```
-- Logs begin at Sun 2020-09-27 15:40:13 UTC. --
Sep 27 17:11:18 test kubelet[2972]: E0927 17:11:18.817089 2972 kubelet.go:2103]
Container runtime network not ready: NetworkReady=false
reason:NetworkPluginNotReady message:docker: network plugin is not ready: cni
config uninitialized
Sep 27 17:11:19 test kubelet[2972]: W0927 17:11:19.198643 2972 cni.go:239]
Unable to update cni config: no networks found in /etc/cni/net.d
```

Lý do các Pod như `kube-apiserver` và `kube-controller-` `manager` khởi động thành công là do chúng sử dụng mạng máy chủ. Vì họ tận dụng mạng máy chủ và không dựa vào mạng Pod nên họ không dễ gặp phải hành vi tương tự mà `core-dns` thấy.

Cilium có thể được triển khai vào cụm bằng cách áp dụng tệp YAML từ tài liệu Cilium.  Khi làm như vậy, `cilium` Pod nói trên sẽ được triển khai trên mọi nút và tập lệnh *cni-install.sh* được chạy. Kiểm tra CNI bin và các thư mục cấu hình, chúng ta có thể thấy các thành phần đã được cài đặt:

```
# ls /opt/cni/bin/ | grep -i cilium
cilium-cni
```

```
# ls /etc/cni/net.d/ | grep -i cilium
05-cilium.conf
```

Với điều này, thời gian chạy kubelet và container sẽ hoạt động như mong đợi. Quan trọng nhất là `core-dns` Pod đã hoạt động! Hình 5-4 minh họa mối quan hệ mà chúng ta đã đề cập đến trong phần này.

**The Container Networking Interface (CNI)** **|** **115**

![Hình](/img/p138-32.jpg)

*Hình 5-4. Docker được sử dụng để chạy container. Kubelet tương tác với CNI* *để gắn các giao diện mạng và định cấu hình mạng của Pod.*

Trong khi ví dụ này khám phá quá trình cài đặt qua Cilium, hầu hết các plugin đều tuân theo mô hình triển khai tương tự. Lý do chính cho việc lựa chọn trình cắm dựa trên cuộc thảo luận trong “Cân nhắc về mạng” trên trang 102. Với suy nghĩ này, chúng ta sẽ chuyển sang khám phá một số trình cắm CNI để hiểu rõ hơn các cách tiếp cận khác nhau.

### Trình cắm CNI

Bây giờ chúng ta sẽ khám phá một vài cách triển khai CNI. CNI có một trong những lựa chọn lớn nhất so với các giao diện khác như CRI.  Do đó, chúng tôi sẽ không cung cấp đầy đủ các plugin mà chúng tôi đề cập và khuyến khích bạn khám phá nhiều hơn những gì chúng tôi sẽ làm. Chúng tôi đã chọn các plugin sau đây vì đây là yếu tố phổ biến nhất mà chúng tôi thấy ở khách hàng và đủ độc đáo để thể hiện sự đa dạng của các phương pháp tiếp cận.

Mạng Pod là nền tảng cho bất kỳ cụm Kubernetes nào. Như vậy, plug-in CNI của bạn sẽ nằm trong đường dẫn quan trọng. Theo thời gian, bạn có thể muốn thay đổi plug-in CNI của mình.  Nếu điều này xảy ra, chúng tôi khuyên bạn nên xây dựng lại các cụm thay vì thực hiện di chuyển tại chỗ. Theo cách tiếp cận này, bạn tạo ra một cụm mới có CNI mới. Sau đó, tùy thuộc vào kiến trúc và mô hình hoạt động của bạn, hãy di chuyển khối lượng công việc sang cụm mới.  Có thể thực hiện di chuyển CNI tại chỗ, nhưng việc này có rủi ro không nhỏ và cần được cân nhắc cẩn thận theo khuyến nghị của chúng tôi.

## Calico

Calico là một plug-in CNI được thiết lập tốt trong hệ sinh thái gốc trên nền tảng đám mây. Project Calico là dự án nguồn mở hỗ trợ plug-in CNI này và Tigera là công ty thương mại cung cấp các tính năng và hỗ trợ dành cho doanh nghiệp.  Calico sử dụng nhiều BGP để truyền bá các tuyến khối lượng công việc giữa các nút và cung cấp khả năng tích hợp với các kết cấu trung tâm dữ liệu lớn hơn.  Cùng với việc cài đặt hệ nhị phân CNI, Calico còn chạy tác nhân `calico-node` trên mỗi máy chủ. Tác nhân này có trình nền BIRD để tạo điều kiện thuận lợi cho việc kết nối BGP giữa các nút và tác nhân Felix, tác nhân này lấy các tuyến đã biết và lập trình chúng vào các bảng lộ trình hạt nhân. Mối quan hệ này được thể hiện trong Hình 5-5.

![Hình](/img/p139-33.jpg)

*Hình 5-5. Mối quan hệ thành phần Calico hiển thị BGP ngang hàng để giao tiếp* *các tuyến đường và lập trình các bảng định tuyến iptables và kernel tương ứng.*

Đối với IPAM, Calico ban đầu tôn trọng cài đặt `cluster-cidr` được mô tả trong “Quản lý địa chỉ IP” trên trang 102. Tuy nhiên, khả năng của nó lớn hơn nhiều so với việc dựa vào phân bổ CIDR cho mỗi nút. Calico tạo CRD được gọi là IPPools. Điều này mang lại nhiều tính linh hoạt trong IPAM, đặc biệt cho phép các tính năng như:

- Định cấu hình kích thước khối cho mỗi nút
- Chỉ định (các) nút nào mà IPPool áp dụng cho
- Phân bổ IPPool cho Không gian tên, thay vì các nút
- Định cấu hình hành vi định tuyến

**CNI Plug-ins** **|** **117**

Được kết hợp với khả năng có nhiều nhóm trên mỗi cụm, bạn có rất nhiều sự linh hoạt trong IPAM và kiến trúc mạng. Theo mặc định, các cụm chạy một IPPool duy nhất, như được hiển thị ở đây:

```
apiVersion: projectcalico.org/v3
kind: IPPool
metadata:
  name: default-ipv4-ippool
spec:
  cidr: 10.30.0.0/16
  blockSize: 29
  ipipMode: Always
  natOutgoing: true
```

CIDR mạng Pod của cụm.

Kích thước của mỗi phân bổ CIDR cấp nút.

Chế độ đóng gói.

Calico cung cấp nhiều cách khác nhau để định tuyến các gói bên trong cụm. Điều này bao gồm:

*Bản địa* Không đóng gói các gói.

*IP trong IP* Đóng gói đơn giản. Gói IP được đặt trong tải trọng của gói khác.

*VXLAN* Đóng gói nâng cao.  Toàn bộ khung L2 được gói gọn trong gói UDP. Thiết lập lớp phủ L2 ảo.

Sự lựa chọn của bạn thường là một chức năng của những gì mạng của bạn có thể hỗ trợ.  Như được mô tả trong “Giao thức định tuyến” ở trang 104, định tuyến gốc có thể sẽ mang lại hiệu suất tốt nhất, kích thước gói nhỏ nhất và trải nghiệm khắc phục sự cố đơn giản nhất.  Tuy nhiên, trong nhiều môi trường, đặc biệt là những môi trường liên quan đến nhiều mạng con, chế độ này không thể thực hiện được.  Các phương pháp đóng gói hoạt động trong hầu hết các môi trường, đặc biệt là VXLAN. Ngoài ra, chế độ VXLAN không yêu cầu sử dụng BGP, đây có thể là giải pháp cho các môi trường nơi việc ngang hàng BGP bị chặn. Một tính năng độc đáo của phương pháp đóng gói của Calico là nó có thể được kích hoạt riêng cho lưu lượng truy cập vượt qua ranh giới mạng con.  Điều này mang lại hiệu suất gần như gốc khi định tuyến trong mạng con mà không làm gián đoạn việc định tuyến bên ngoài mạng con. Điều này có thể được kích hoạt bằng cách đặt `ipipMode` của IPPool thành `CrossSubnet`. Hình 5-6 thể hiện hành vi này.

![Hình](/img/p141-34.jpg)

*Hìnhure 5-6. Hành vi lưu lượng truy cập khi chế độ CrossSubnet IP-in-IP được bậted.*

Theo mặc định, đối với việc triển khai Calico luôn bật BGP, không cần thực hiện thêm công việc nào nhờ daemon BGP tích hợp sẵn trong `calico-node` Pod.  Trong các kiến trúc phức tạp hơn, các tổ chức sử dụng chức năng BGP này như một cách để giới thiệu các bộ phản xạ định tuyến, đôi khi được yêu cầu ở quy mô lớn khi cách tiếp cận toàn lưới (mặc định) trở nên hạn chế. Cùng với bộ phản xạ tuyến đường, tính năng ngang hàng có thể được cấu hình để giao tiếp với các bộ định tuyến mạng, từ đó có thể làm cho mạng tổng thể nhận biết được các tuyến đường đến IP Pod. Tất cả điều này được định cấu hình bằng BGPPeer CRD của Calico, xem tại đây:

```
apiVersion: projectcalico.org/v3
kind: BGPPeer
metadata:
  name: external-router
spec:
  peerIP: 192.23.11.100
  asNumber: 64567
  nodeSelector: routing-option == 'external'
```

IP của thiết bị để (bgp) ngang hàng.

ID hệ thống tự trị của cụm.

Những nút cụm nào sẽ ngang hàng với thiết bị này.  Trường này là tùy chọn.  Khi bị bỏ qua, cấu hình BGPPeer được coi là  *toàn cầu*.  Không ngang hàng toàn cầu chỉ được khuyến khích khi một tập hợp các nút nhất định sẽ cung cấp khả năng định tuyến duy nhất, chẳng hạn như cung cấp các IP có thể định tuyến.

**CNI Plug-ins** **|** **119**

Về chính sách mạng, Calico triển khai đầy đủ API Kubernetes NetworkPolicy. Calico cung cấp hai CRD bổ sung để tăng cường chức năng.  Chúng bao gồm (projectcalico.org/v3).NetworkPolicy và GlobalNetworkPolicy.  Các API dành riêng cho Calico này trông tương tự như Kubernetes NetworkPolicy nhưng có các quy tắc hiệu quả hơn và biểu thức đánh giá phong phú hơn.  Ngoài ra, thứ tự chính sách và chính sách lớp ứng dụng (yêu cầu tích hợp với Istio) cũng được hỗ trợ. GlobalNetworkPolicy đặc biệt hữu ích vì nó áp dụng chính sách ở cấp độ toàn cụm. Điều này giúp dễ dàng đạt được các mô hình như phân đoạn vi mô, trong đó tất cả lưu lượng truy cập bị từ chối theo mặc định và đầu ra/đầu vào được mở dựa trên nhu cầu khối lượng công việc. Bạn có thể áp dụng GlobalNetworkPolicy để từ chối tất cả lưu lượng truy cập ngoại trừ các dịch vụ quan trọng như DNS. Sau đó, ở cấp độ Không gian tên, bạn có thể mở quyền truy cập vào và ra tương ứng. Nếu không có GlobalNetworkPolicy, chúng tôi sẽ cần thêm và quản lý các quy tắc từ chối tất cả trong *mọi* Không gian tên.

Trong lịch sử, Calico đã sử dụng iptables để thực hiện các quyết định định tuyến gói. Đối với Dịch vụ, Calico dựa vào chương trình do kube-proxy thực hiện để giải quyết điểm cuối cho Dịch vụ. Đối với chính sách mạng, Calico lập trình iptables để xác định xem một gói có được phép vào hay rời khỏi máy chủ hay không. Tại thời điểm viết bài này, Calico đã giới thiệu tùy chọn bảng dữ liệu eBPF. Chúng tôi hy vọng, theo thời gian, nhiều chức năng hơn được Calico sử dụng sẽ được chuyển vào mô hình này.

### Cilium

Cilium là một plug-in CNI mới hơn so với Calico. Đây là plug-in CNI đầu tiên sử dụng Bộ lọc gói Berkeley (eBPF) mở rộng.  Điều này có nghĩa là thay vì xử lý các gói trong không gian người dùng, nó có thể thực hiện việc đó mà không cần rời khỏi không gian kernel.  Khi được ghép nối với Đường dẫn dữ liệu eXpress (XDP), các móc nối có thể được thiết lập trong trình điều khiển NIC để đưa ra quyết định định tuyến. Điều này cho phép các quyết định định tuyến được thực hiện ngay lập tức khi nhận được gói tin. Là một công nghệ, eBPF đã chứng minh được hiệu suất và quy mô tại các tổ chức như Facebook và Netflix.  Với việc sử dụng eBPF, Cilium có thể yêu cầu các tính năng nâng cao xung quanh khả năng mở rộng, khả năng quan sát và bảo mật. Sự tích hợp sâu với BPF này có nghĩa là các mối quan tâm chung về CNI như thực thi NetworkPolicy không còn được xử lý thông qua iptables trong không gian người dùng nữa.  Thay vào đó, việc sử dụng rộng rãi bản đồ eBPF cho phép đưa ra quyết định nhanh chóng theo cách có thể mở rộng khi ngày càng có nhiều quy tắc được thêm vào. Hình 5-7 hiển thị tổng quan cấp cao về ngăn xếp có cài đặt Cilium.

![Hình](/img/p143-35.jpg)

*Hình 5-7. Cilium tương tác với các chương trình và bản đồ eBPF ở cấp hạt nhân.*

Đối với IPAM, Cilium tuân theo mô hình ủy quyền IPAM cho việc tích hợp nhà cung cấp đám mây hoặc tự quản lý nó. Trong trường hợp phổ biến nhất là Cilium quản lý IPAM, nó sẽ phân bổ Pod CIDR cho mỗi nút. Theo mặc định, Cilium sẽ quản lý các CIDR này độc lập với việc phân bổ Nút Kubernetes.  Địa chỉ cấp nút sẽ được hiển thị trong `CiliumNode` CRD. Điều này sẽ mang lại sự linh hoạt hơn trong việc quản lý IPAM và được ưa chuộng hơn. Nếu bạn muốn tuân theo phân bổ CIDR mặc định được thực hiện trong Kubernetes dựa trên Pod CIDR của nó, Cilium sẽ cung cấp chế độ IPAM `kubernetes`. Điều này sẽ dựa vào Pod CIDR được phân bổ cho mỗi nút được hiển thị trong đối tượng Node. Sau đây là ví dụ về đối tượng `CiliumNode`. Bạn có thể mong đợi một trong những thứ này tồn tại cho mỗi nút trong cụm:

```
apiVersion: cilium.io/v2
kind: CiliumNode
metadata:
  name: node-a
spec:
  addresses:
  - ip: 192.168.122.126
    type: InternalIP
  - ip: 10.0.0.245
    type: CiliumInternalIP
  health:
    ipv4: 10.0.0.78
```

**CNI Plug-ins** **|** **121**

```
  ipam:
    podCIDRs:
    - 10.0.0.0/24
```

Địa chỉ IP của nút khối lượng công việc này.

CIDR được phân bổ cho nút này. Kích thước của sự phân bổ này có thể được kiểm soát trong cấu hình của Ci-ium bằng cách sử dụng `cluster-pool-ipv4-mask-size: "24"`. Tương tự như Calico, Cilium cung cấp các chế độ định tuyến gốc và đóng gói. Chế độ mặc định được đóng gói. Cilium hỗ trợ sử dụng các giao thức đường hầm VXLAN hoặc Geneve. Chế độ này sẽ hoạt động với hầu hết các mạng miễn là có sẵn khả năng định tuyến từ máy chủ đến máy chủ.  Để chạy ở chế độ gốc, các tuyến Pod phải được hiểu ở một mức độ nào đó.  Ví dụ: Cilium hỗ trợ sử dụng ENI của AWS cho IPAM. Trong mô hình này, các IP Pod được VPC biết và vốn có thể định tuyến được. Để chạy chế độ gốc với IPAM do Cilium quản lý, giả sử cụm chạy trong cùng phân đoạn L2, `auto-direct-` `node-routes: true` có thể được thêm vào cấu hình của Cilium.  Cilium sau đó sẽ lập trình các bảng lộ trình của máy chủ tương ứng. Nếu bạn mở rộng mạng L2, bạn có thể cần phải giới thiệu các giao thức định tuyến bổ sung như BGP để phân phối các tuyến đường. Về chính sách mạng, Cilium có thể thực thi API Kubernetes NetworkPolicy. Để thay thế cho chính sách này, Cilium cung cấp CiliumNetworkPolicy và CiliumClusterwideNetworkPolicy của riêng mình. Sự khác biệt chính giữa hai điều này là phạm vi của chính sách. CiliumNetworkPolicy nằm trong phạm vi Không gian tên, trong khi CiliumClusterwideNet-workPolicy nằm trong phạm vi toàn cụm.  Cả hai đều có chức năng tăng cường vượt quá khả năng của Kubernetes NetworkPolicy. Cùng với việc hỗ trợ chính sách lớp 3 dựa trên nhãn, họ còn hỗ trợ chính sách dựa trên độ phân giải DNS và các yêu cầu cấp ứng dụng (lớp 7).

Mặc dù hầu hết các plugin CNI không liên quan đến Dịch vụ nhưng Cilium cung cấp một giải pháp thay thế kube-proxy đầy đủ tính năng.  Chức năng này được tích hợp vào `cilium-agent` được triển khai cho mỗi nút. Để triển khai ở chế độ này, bạn cần đảm bảo rằng kube-proxy không có trong cụm của mình và cài đặt `KubeProxyReplacement` được đặt thành `strict` trong Cilium.  Khi sử dụng chế độ này, Cilium sẽ định cấu hình các tuyến cho Dịch vụ trong bản đồ eBPF, giúp độ phân giải nhanh như O(1).  Điều này trái ngược với kube-proxy, vốn triển khai Dịch vụ trong chuỗi iptables và có thể gây ra sự cố trên quy mô lớn và/hoặc khi có tỷ lệ Dịch vụ rời rạc cao. Ngoài ra, CLI do Cilium cung cấp mang lại trải nghiệm tốt khi khắc phục sự cố các cấu trúc như Dịch vụ hoặc chính sách mạng.  Thay vì cố gắng diễn giải chuỗi iptables, bạn có thể truy vấn hệ thống như sau:

```
kubectl exec -it -n kube-system cilium-fmh8d -- cilium service list
```

```
ID   Frontend               Service Type   Backend
[...]
7    192.40.23.111:80       ClusterIP      1 => 10.30.0.28:80
                                           2 => 10.30.0.21:80
```

Việc Cilium sử dụng các chương trình và bản đồ eBPF khiến nó trở thành một lựa chọn CNI cực kỳ hấp dẫn và thú vị.  Bằng cách tiếp tục tận dụng các chương trình eBPF, nhiều chức năng hơn sẽ được giới thiệu để tích hợp với Cilium—ví dụ: khả năng trích xuất dữ liệu luồng, vi phạm chính sách, v.v.  Để trích xuất và trình bày dữ liệu có giá trị này, hubble đã được giới thiệu. Nó sử dụng các chương trình eBPF của Cilium để cung cấp giao diện người dùng và CLI cho người vận hành.

Cuối cùng, chúng ta nên đề cập rằng chức năng eBPF do Cilium cung cấp có thể chạy cùng với nhiều nhà cung cấp CNI hiện có. Điều này đạt được bằng cách chạy Cilium ở chế độ chuỗi CNI của nó.  Ở chế độ này, một plug-in hiện có như VPC CNI của AWS sẽ xử lý việc định tuyến và IPAM. Trách nhiệm của Cilium sẽ chỉ là chức năng được cung cấp bởi các chương trình eBPF khác nhau bao gồm khả năng quan sát mạng, cân bằng tải và thực thi chính sách mạng. Cách tiếp cận này có thể thích hợp hơn khi bạn không thể chạy Cilium hoàn toàn trong môi trường của mình hoặc muốn thử nghiệm chức năng của nó cùng với lựa chọn CNI hiện tại của bạn.

### AWS VPC CNI

VPC CNI của AWS thể hiện một cách tiếp cận rất khác với những gì chúng tôi đã đề cập đến nay.  Thay vì chạy mạng Pod độc lập với mạng nút, nó tích hợp hoàn toàn các Pod vào cùng một mạng.  Vì mạng thứ hai không được giới thiệu nên những lo ngại xung quanh việc phân phối tuyến đường hoặc giao thức đường hầm không còn cần thiết nữa. Khi Pod được cung cấp IP, nó sẽ trở thành một phần của mạng giống như cách máy chủ EC2 làm. Nó tuân theo các bảng định tuyến giống như bất kỳ máy chủ nào khác trong mạng con. Amazon gọi đây là mạng VPC gốc.

Đối với IPAM, daemon sẽ đính kèm giao diện mạng đàn hồi thứ hai (ENI) vào nút Kubernetes. Sau đó, nó sẽ duy trì một nhóm IP phụ mà cuối cùng sẽ được gắn vào Pod. Số lượng IP có sẵn cho một nút tùy thuộc vào kích thước phiên bản EC2. Các IP này thường là IP “riêng tư” từ bên trong VPC. Như đã đề cập trước đó trong chương này, điều này sẽ tiêu tốn không gian IP từ VPC của bạn và làm cho hệ thống IPAM phức tạp hơn mạng Pod hoàn toàn độc lập. Tuy nhiên, việc định tuyến lưu lượng truy cập và xử lý sự cố đã được đơn giản hóa đáng kể do chúng tôi không giới thiệu mạng mới! Hình 5-8 minh họa thiết lập IPAM với AWS VPC CNI.

**CNI Plug-ins** **|** **123**

![Hình](/img/p146-36.jpg)

*Hình 5-8. Daemon IPAM chịu trách nhiệm duy trì ENI và nhóm IP phụ.*

Việc sử dụng ENI sẽ ảnh hưởng đến số lượng Pod bạn có thể chạy trên mỗi nút.  AWS duy trì một danh sách trên trang GitHub tương ứng với loại phiên bản với các Pod tối đa.

### Multus

Cho đến nay, chúng ta đã đề cập đến các plug-in CNI cụ thể gắn giao diện vào Pod, do đó làm cho nó khả dụng trên mạng. Nhưng điều gì sẽ xảy ra nếu một Pod cần được gắn vào nhiều mạng? Đây là lúc plug-in Multus CNI phát huy tác dụng. Mặc dù không quá phổ biến nhưng có những trường hợp sử dụng trong ngành viễn thông yêu cầu ảo hóa chức năng mạng (NFV) để định tuyến lưu lượng truy cập đến một mạng cụ thể, chuyên dụng.

Multus có thể được coi là một CNI cho phép sử dụng nhiều CNI khác.  Trong mô hình này, Multus trở thành plug-in CNI được Kubernetes tương tác.  Multus được cấu hình với một mạng mặc định, thường là mạng dự kiến sẽ hỗ trợ giao tiếp giữa Pod với Pod. Đây thậm chí có thể là một trong những plug-in mà chúng ta đã nói đến trong chương này!  Sau đó, Multus hỗ trợ định cấu hình mạng thứ cấp bằng cách chỉ định các plug-in bổ sung có thể được sử dụng để gắn giao diện khác vào Pod. Sau đó, các nhóm có thể được chú thích bằng nội dung như `k8s.v1.cni.cncf.io/networks:` `sriov-conf` để đính kèm một mạng bổ sung.  Hình 5-9 hiển thị kết quả của cấu hình này.

![Hình](/img/p147-37.jpg)

*Hình 5-9. Luồng lưu lượng của cấu hình Multinetwork đa mạng.*

**CNI Plug-ins** **|** **125**

### Các plugin bổ sung

Bối cảnh của các plugin rất rộng lớn và chúng tôi chỉ đề cập đến một tập hợp con rất nhỏ. Tuy nhiên, những điều được đề cập trong chương này xác định một số khác biệt chính mà bạn sẽ tìm thấy trong các plug-in. Phần lớn các lựa chọn thay thế có những cách tiếp cận khác nhau đối với công cụ được sử dụng để hỗ trợ kết nối mạng, tuy nhiên nhiều nguyên tắc cốt lõi vẫn giữ nguyên. Danh sách sau đây xác định một số plug-in bổ sung và cung cấp một cái nhìn thoáng qua về phương pháp kết nối mạng của chúng: *Antrea* Mặt phẳng dữ liệu được hỗ trợ thông qua Open vSwitch.  Cung cấp định tuyến hiệu suất cao cùng với khả năng xem xét dữ liệu luồng nội tâm.

*Dệt* Mạng lớp phủ cung cấp nhiều cơ chế định tuyến lưu lượng—ví dụ: các tùy chọn đường dẫn dữ liệu nhanh sử dụng mô-đun OVS để duy trì quá trình xử lý gói trong kernel.

*vải nỉ* Mạng lớp 3 đơn giản dành cho Pod và một trong những CNI đời đầu. Nó hỗ trợ nhiều chương trình phụ trợ nhưng được cấu hình phổ biến nhất để sử dụng VXLAN. **Tóm tắt** Hệ sinh thái mạng Kubernetes/container có rất nhiều tùy chọn. Điều này là tốt! Như chúng tôi đã đề cập trong suốt chương này, các yêu cầu về mạng có thể khác nhau đáng kể giữa các tổ chức. Việc chọn một trình cắm CNI có thể là một trong những cân nhắc cơ bản nhất cho nền tảng ứng dụng cuối cùng của bạn. Mặc dù việc khám phá nhiều tùy chọn có thể khiến bạn cảm thấy choáng ngợp nhưng chúng tôi khuyên bạn nên nỗ lực để hiểu rõ hơn các yêu cầu kết nối mạng của môi trường và ứng dụng của mình.  Với sự hiểu biết sâu sắc về điều này, bạn sẽ có được sự lựa chọn plug-in mạng phù hợp!

