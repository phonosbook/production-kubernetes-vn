---
title: "CHAPTER 1 — Con đường dẫn đến sản xuất"
---

# CHAPTER 1 — Con đường dẫn đến sản xuất

Trong những năm qua, thế giới đã chứng kiến việc áp dụng rộng rãi Kubernetes trong các tổ chức.  Không còn nghi ngờ gì nữa, mức độ phổ biến của nó đã được tăng tốc nhờ sự gia tăng của khối lượng công việc được đóng gói và các dịch vụ vi mô. Khi các nhóm vận hành, cơ sở hạ tầng và phát triển đạt đến điểm uốn cần xây dựng, vận hành và hỗ trợ các khối lượng công việc này, một số người đang chuyển sang Kubernetes như một phần của giải pháp. Kubernetes là một dự án khá non trẻ so với các dự án mã nguồn mở lớn khác như Linux. Bằng chứng là nhiều khách hàng mà chúng tôi làm việc cùng cho thấy đây vẫn còn là những ngày đầu đối với hầu hết người dùng Kubernetes.  Mặc dù nhiều tổ chức đã có Kubernetes nhưng có rất ít tổ chức đạt đến sản xuất và thậm chí còn ít hoạt động ở quy mô hơn.  Trong chương này, chúng ta sẽ tạo tiền đề cho hành trình mà nhiều nhóm kỹ thuật đang thực hiện với Kubernetes. Cụ thể, chúng tôi sẽ vạch ra một số cân nhắc chính mà chúng tôi xem xét khi xác định lộ trình sản xuất.

### Định nghĩa Kubernetes

Kubernetes có phải là một nền tảng không?  Cơ sở hạ tầng?  Một ứng dụng?  Không thiếu những nhà lãnh đạo tư tưởng có thể cung cấp cho bạn định nghĩa chính xác về Kubernetes là gì. Thay vì thêm vào đống ý kiến này, chúng ta hãy dồn sức vào việc làm rõ các vấn đề mà Kubernetes giải quyết. Sau khi được xác định, chúng ta sẽ khám phá cách xây dựng dựa trên bộ tính năng này theo cách giúp chúng ta đạt được kết quả sản xuất. Trạng thái lý tưởng của “Kubernetes sản xuất” ngụ ý rằng chúng ta đã đạt đến trạng thái mà khối lượng công việc phục vụ thành công lưu lượng sản xuất. Tên  *Kubernetes* có thể là một thuật ngữ chung.  Duyệt nhanh trên GitHub cho thấy tổ chức `kubernetes` chứa (tại thời điểm viết bài này) 69 kho lưu trữ. Sau đó là `kubernetes-sigs` chứa khoảng 107 dự án. Và đừng để chúng tôi bắt đầu với hàng trăm dự án Cloud Native Computing Foundation (CNCF) hoạt động trong bối cảnh này! Vì lợi ích của cuốn sách này, *Kubernetes* sẽ chỉ giới thiệu riêng vào dự án cốt lõi. Vậy cốt lõi là gì? Dự án cốt lõi được chứa trong kho kubernetes/kubernetes.  Đây là vị trí dành cho các thành phần chính mà chúng tôi tìm thấy trong hầu hết các cụm Kubernetes.  Khi chạy một cụm có các thành phần này, chúng ta có thể mong đợi các chức năng sau:

- Lập kế hoạch khối lượng công việc trên nhiều máy chủ
- Hiển thị API khai báo, có thể mở rộng để tương tác với hệ thống
- Cung cấp CLI, `kubectl` để con người tương tác với máy chủ API
- Điều chỉnh từ trạng thái hiện tại của đối tượng đến trạng thái mong muốn
- Cung cấp khả năng trừu tượng hóa dịch vụ cơ bản để hỗ trợ định tuyến các yêu cầu đến và đi từ khối lượng công việc
- Hiển thị nhiều giao diện để hỗ trợ kết nối mạng, lưu trữ và hơn thế nữa

Những khả năng này tạo ra thứ mà chính dự án tuyên bố là *một bộ điều phối container cấp sản* *xuất*.  Nói một cách đơn giản hơn, Kubernetes cung cấp một cách để chúng ta chạy và lên lịch khối lượng công việc được chứa trong bộ chứa trên nhiều máy chủ. Hãy ghi nhớ khả năng chính này khi chúng ta tìm hiểu sâu hơn. Theo thời gian, chúng tôi hy vọng có thể chứng minh được khả năng này, mặc dù là nền tảng, nhưng chỉ là một phần trong hành trình sản xuất của chúng tôi.

### Các thành phần cốt lõi

Các thành phần cung cấp chức năng mà chúng ta đã đề cập là gì? Như chúng tôi đã đề cập, các thành phần cốt lõi nằm trong kho lưu trữ `kubernetes/kubernetes`. Nhiều người trong chúng ta tiêu thụ những thành phần này theo những cách khác nhau. Ví dụ: những người đang chạy các dịch vụ được quản lý như Google Kubernetes Engine (GKE) có thể tìm thấy từng thành phần có trên máy chủ.  Những người khác có thể tải xuống các tệp nhị phân từ kho lưu trữ hoặc nhận các phiên bản đã được ký từ nhà cung cấp.  Bất chấp điều đó, bất kỳ ai cũng có thể tải xuống bản phát hành Kubernetes từ kho lưu trữ `kubernetes/kubernetes`.  Sau khi tải xuống và giải nén một bản phát hành, các tệp nhị phân có thể được truy xuất bằng lệnh `cluster/get-kube-` `binaries.sh`. Điều này sẽ tự động phát hiện kiến trúc mục tiêu của bạn và tải xuống các thành phần máy chủ và máy khách. Chúng ta hãy xem điều này trong đoạn mã sau và sau đó khám phá các thành phần chính:

```
$ ./cluster/get-kube-binaries.sh
```

```
Kubernetes release: v1.18.6
Server: linux/amd64  (to override, set KUBERNETES_SERVER_ARCH)
Client: linux/amd64  (autodetected)
```

```
Will download kubernetes-server-linux-amd64.tar.gz from https://dl.k8s.io/v1.18.6
Will download and extract kubernetes-client-linux-amd64.tar.gz
Is this ok? [Y]/n
```

Bên trong các thành phần máy chủ đã tải xuống, có thể được lưu vào *server/kubernetes-server-$ {ARCH}.tar.gz*, bạn sẽ tìm thấy các mục chính tạo nên cụm Kubernetes: *Máy chủ API* Điểm tương tác chính cho tất cả các thành phần và người dùng Kubernetes. Đây là nơi chúng ta lấy, thêm, xóa và thay đổi các đối tượng. Máy chủ API ủy quyền trạng thái cho một chương trình phụ trợ, phổ biến nhất là etcd.

*kubelet* Tác nhân trên máy chủ giao tiếp với máy chủ API để báo cáo trạng thái của nút và hiểu khối lượng công việc nào sẽ được lên lịch trên nút đó. Nó giao tiếp với thời gian chạy vùng chứa của máy chủ, chẳng hạn như Docker, để đảm bảo khối lượng công việc được lên lịch cho nút được khởi động và hoạt động tốt.

*Trình quản lý bộ điều khiển* Một bộ bộ điều khiển, được đóng gói trong một tệp nhị phân duy nhất, xử lý việc điều chỉnh nhiều đối tượng cốt lõi trong Kubernetes. Khi trạng thái mong muốn được khai báo, ví dụ: ba bản sao trong Triển khai, bộ điều khiển bên trong sẽ xử lý việc tạo các Pod mới để đáp ứng trạng thái này.

*Bộ lập lịch* Xác định nơi khối lượng công việc sẽ chạy dựa trên những gì nó cho là nút tối ưu. Nó sử dụng tính năng lọc và tính điểm để đưa ra quyết định này.

*Proxy Kube* Triển khai các dịch vụ Kubernetes cung cấp IP ảo có thể định tuyến đến các Pod phụ trợ. Điều này được thực hiện bằng cách sử dụng cơ chế lọc gói trên máy chủ như `iptables` hoặc `ipvs`.

Mặc dù không phải là danh sách đầy đủ nhưng đây là những thành phần chính tạo nên chức năng cốt lõi mà chúng ta đã thảo luận. Về mặt kiến trúc, Hình 1-1 cho thấy các thành phần này hoạt động cùng nhau như thế nào.

Kiến trúc Kubernetes có nhiều biến thể. Ví dụ: nhiều cụm chạy kube-apiserver, kube-scheduler và kube-controller- manager dưới dạng vùng chứa. Điều này có nghĩa là mặt phẳng điều khiển cũng có thể chạy container-runtime, kubelet và kube-proxy.  Những cân nhắc triển khai này sẽ được đề cập trong chương tiếp theo.

**Defining Kubernetes** **|** **3**

![Hình](/img/p026-3.jpg)

*Hình 1-1. Các thành phần chính tạo nên cụm Kubernetes. Đường viền đứt nét thể* *hiện các thành phần không thuộc Kubernetes cốt lõi.*

### Ngoài khả năng phối hợp—Chức năng mở rộng

Có những lĩnh vực mà Kubernetes làm được nhiều việc hơn là chỉ điều phối khối lượng công việc.  Như đã đề cập, thành phần chương trình kube-proxy lưu trữ để cung cấp trải nghiệm IP ảo (VIP) cho khối lượng công việc. Kết quả là các địa chỉ IP nội bộ được thiết lập và định tuyến đến một hoặc nhiều Pod cơ bản.  Mối quan tâm này chắc chắn vượt xa việc chạy và lên lịch cho khối lượng công việc được chứa trong container. Về lý thuyết, thay vì triển khai điều này như một phần của Kubernetes cốt lõi, dự án có thể đã xác định API dịch vụ và yêu cầu một trình cắm thêm để triển khai tính năng trừu tượng hóa Dịch vụ. Cách tiếp cận này sẽ yêu cầu người dùng lựa chọn giữa nhiều loại plugin trong hệ sinh thái thay vì đưa nó làm chức năng cốt lõi. Đây là mô hình mà nhiều API Kubernetes, chẳng hạn như Ingress và NetworkPolicy, sử dụng.  Ví dụ: việc tạo đối tượng Ingress trong cụm Kubernetes không đảm bảo hành động được thực hiện.  Nói cách khác, mặc dù API tồn tại nhưng nó không phải là chức năng cốt lõi. Các nhóm phải xem xét họ muốn sử dụng công nghệ nào để triển khai API này. Đối với Ingress, nhiều người sử dụng bộ điều khiển như ingress-nginx, chạy trong cụm. Nó triển khai API bằng cách đọc các đối tượng Ingress và tạo cấu hình NGINX cho các phiên bản NGINX trỏ vào Pod.  Tuy nhiên, `ingress-nginx` là một trong nhiều lựa chọn.  Project Contour triển khai cùng một API Ingress nhưng thay vào đó lại lập trình các phiên bản của đặc phái viên, proxy làm nền tảng cho Contour. Nhờ mô hình có thể cắm này, các đội có nhiều lựa chọn khác nhau.

### Giao diện Kubernetes

Mở rộng ý tưởng thêm chức năng này, bây giờ chúng ta nên khám phá các giao diện. Giao diện Kubernetes cho phép chúng tôi tùy chỉnh và xây dựng dựa trên chức năng cốt lõi. Chúng tôi coi giao diện là một định nghĩa hoặc hợp đồng về cách tương tác với một thứ gì đó.  Trong phát triển phần mềm, điều này tương đương với ý tưởng xác định chức năng mà các lớp hoặc cấu trúc nào có thể triển khai. Trong các hệ thống như Kubernetes, chúng tôi triển khai các plugin đáp ứng các giao diện này, cung cấp chức năng như kết nối mạng. Một ví dụ cụ thể về mối quan hệ giao diện/trình cắm này là Giao diện thời gian chạy vùng chứa (CRI). Trong những ngày đầu của Kubernetes, chỉ có một thời gian chạy container được hỗ trợ là Docker.  Mặc dù Docker ngày nay vẫn còn hiện diện trong nhiều cụm, nhưng ngày càng có nhiều người quan tâm đến việc sử dụng các giải pháp thay thế như containerd hoặc CRI-O. Hình 1-2 minh họa mối quan hệ này với hai thời gian chạy container này.

![Hình](/img/p027-4.jpg)

*Hình 1-2. Hai nút khối lượng công việc chạy hai thời gian chạy vùng chứa khác* *nhau. Kubelet gửi các lệnh được xác định trong CRI chẳng hạn như* `CreateContainer` *và mong muốn thời gian chạy đáp ứng yêu cầu và phản hồi.*

Trong nhiều giao diện, các lệnh, chẳng hạn như `CreateContainerRequest` hoặc `PortForwardRe` `quest`, được đưa ra dưới dạng lệnh gọi thủ tục từ xa (RPC). Trong trường hợp CRI, giao tiếp diễn ra qua GRPC và kubelet mong đợi các phản hồi như `CreateContainerResponse` và `PortForwardResponse`.  Trong Hình 1-2, bạn cũng sẽ nhận thấy hai mô hình khác nhau để đáp ứng CRI. CRI-O được xây dựng ngay từ đầu để triển khai CRI. Do đó kubelet đưa ra các lệnh này trực tiếp cho nó.

**Defining Kubernetes** **|** **5** containerd hỗ trợ một plug-in hoạt động như một miếng đệm giữa kubelet và các giao diện của chính nó. Bất kể kiến trúc chính xác là gì, điều quan trọng là thực thi thời gian chạy vùng chứa mà không cần kubelet phải có kiến thức vận hành về cách điều này xảy ra trong *mọi thời gian chạy có thể*. Khái niệm này là điều làm cho các giao diện trở nên mạnh mẽ trong cách chúng ta kiến trúc, xây dựng và triển khai các cụm Kubernetes. Theo thời gian, chúng tôi thậm chí còn thấy một số chức năng bị xóa khỏi dự án cốt lõi để chuyển sang mô hình trình cắm này.  Đây là những thứ đã tồn tại trong lịch sử “trong cây”, nghĩa là trong cơ sở mã `kubernetes/kubernetes`. Một ví dụ về điều này là tích hợp nhà cung cấp đám mây (CPI). Hầu hết các CPI theo truyền thống được đưa vào các thành phần như trình quản lý bộ điều khiển kube và kubelet.  Những tích hợp này thường xử lý các vấn đề như cung cấp bộ cân bằng tải hoặc tiết lộ siêu dữ liệu của nhà cung cấp đám mây. Đôi khi, đặc biệt là trước khi tạo Giao diện lưu trữ container (CSI), các nhà cung cấp này đã cung cấp lưu trữ khối và cung cấp lưu trữ khối cho khối lượng công việc chạy trong Kubernetes. Có rất nhiều chức năng tồn tại trong Kubernetes, chưa kể nó cần được triển khai lại cho mọi nhà cung cấp có thể! Là một giải pháp tốt hơn, bộ phận hỗ trợ đã được chuyển sang mô hình giao diện riêng, ví dụ: kubernetes/cloud-provider, mô hình này có thể được triển khai bởi nhiều dự án hoặc nhà cung cấp. Cùng với việc giảm thiểu sự mở rộng trong cơ sở mã Kubernetes, điều này cho phép quản lý chức năng CPI ngoài phạm vi của các cụm Kubernetes cốt lõi.  Điều này bao gồm các quy trình phổ biến như nâng cấp hoặc vá các lỗ hổng.

Ngày nay, có một số giao diện cho phép tùy chỉnh và bổ sung chức năng trong Kubernetes. Sau đây là danh sách cấp cao mà chúng tôi sẽ mở rộng qua các chương trong cuốn sách này:

- Giao diện mạng container (CNI) cho phép các nhà cung cấp mạng xác định cách họ thực hiện mọi việc từ IPAM đến định tuyến gói thực tế.
- Giao diện lưu trữ vùng chứa (CSI) cho phép các nhà cung cấp dịch vụ lưu trữ đáp ứng các yêu cầu khối lượng công việc trong cụm.  Được triển khai phổ biến cho các công nghệ như ceph, vSAN và EBS.
- Giao diện thời gian chạy vùng chứa (CRI) cho phép nhiều thời gian chạy khác nhau, những thời gian chạy phổ biến bao gồm Docker, containerd và CRI-O. Nó cũng cho phép phát triển các thời gian chạy ít truyền thống hơn, chẳng hạn như pháo, thúc đẩy KVM cung cấp một máy ảo tối thiểu.
- Giao diện lưới dịch vụ (SMI) là một trong những giao diện mới hơn để tấn công hệ sinh thái Kubernetes. Nó hy vọng sẽ thúc đẩy sự nhất quán khi xác định những thứ như chính sách giao thông, đo từ xa và quản lý.
- Giao diện nhà cung cấp đám mây (CPI) cho phép các nhà cung cấp như VMware, AWS, Azure, v.v. viết các điểm tích hợp cho dịch vụ đám mây của họ với các cụm Kubernetes.
- Thông số thời gian chạy của Sáng kiến vùng chứa mở. (OCI) tiêu chuẩn hóa các định dạng hình ảnh để đảm bảo rằng hình ảnh vùng chứa được tạo từ một công cụ, khi tuân thủ, có thể chạy trong mọi thời gian chạy vùng chứa tuân thủ OCI. Điều này không liên quan trực tiếp đến Kubernetes nhưng là một trợ giúp phụ trợ trong việc thúc đẩy mong muốn có thời gian chạy container có thể cắm được (CRI). **Tóm tắt Kubernetes** Bây giờ chúng tôi đã tập trung vào phạm vi của Kubernetes.  Nó là một  *bộ điều phối* *vùng chứa*, với một vài tính năng bổ sung ở đây và ở đó. Nó cũng có khả năng được mở rộng và tùy chỉnh bằng cách tận dụng các plug-in cho giao diện. Kubernetes có thể là nền tảng cho nhiều tổ chức đang tìm kiếm một phương tiện tinh tế để chạy ứng dụng của họ. Tuy nhiên, chúng ta hãy lùi lại một chút. Nếu chúng tôi sử dụng các hệ thống hiện tại được sử dụng để chạy các ứng dụng trong tổ chức của bạn và thay thế chúng bằng Kubernetes, liệu điều đó có đủ không? Đối với nhiều người trong chúng ta, có nhiều thứ liên quan hơn đến các thành phần và máy móc tạo nên “nền tảng ứng dụng” hiện tại của chúng ta. Trong lịch sử, chúng ta đã chứng kiến rất nhiều khó khăn khi các tổ chức giữ quan điểm phải có chiến lược “Kubernetes”—hoặc khi họ cho rằng Kubernetes sẽ là một chức năng bắt buộc thích hợp để hiện đại hóa cách họ xây dựng và chạy phần mềm. Kubernetes là một công nghệ, một công nghệ tuyệt vời, nhưng nó thực sự không phải là tâm điểm của nơi bạn hướng tới trong lĩnh vực cơ sở hạ tầng, nền tảng và/hoặc phần mềm hiện đại. Chúng tôi xin lỗi nếu điều này có vẻ hiển nhiên, nhưng bạn sẽ ngạc nhiên khi biết có bao nhiêu kiến trúc sư điều hành hoặc cấp cao hơn mà chúng tôi nói chuyện tin rằng bản thân Kubernetes là câu trả lời cho các vấn đề, trong khi trên thực tế, vấn đề của họ xoay quanh việc phân phối ứng dụng, phát triển phần mềm hoặc các vấn đề về tổ chức/con người.  Tốt nhất nên coi Kubernetes như một mảnh ghép cho phép bạn cung cấp nền tảng cho các ứng dụng của mình. Chúng tôi đã và đang nghiên cứu ý tưởng về nền tảng ứng dụng này. Chúng tôi sẽ khám phá ý tưởng này ở phần tiếp theo.

## Xác định nền tảng ứng dụng

Trong lộ trình sản xuất của chúng tôi, điều quan trọng là chúng tôi phải xem xét ý tưởng về một nền tảng ứng dụng. Chúng tôi xác định nền tảng ứng dụng là nơi khả thi để chạy khối lượng công việc. Giống như hầu hết các định nghĩa trong cuốn sách này, mức độ thỏa mãn điều đó sẽ khác nhau tùy theo từng tổ chức. Các kết quả được nhắm mục tiêu sẽ rất rộng lớn và được mong muốn đối với các bộ phận khác nhau của doanh nghiệp— ví dụ: các nhà phát triển hài lòng, giảm chi phí hoạt động và vòng phản hồi nhanh hơn trong việc cung cấp phần mềm là một số ít. Nền tảng ứng dụng thường là nơi chúng ta thấy mình ở điểm giao thoa giữa ứng dụng và cơ sở hạ tầng. Các mối quan tâm như trải nghiệm của nhà phát triển (devx) thường là nguyên lý chính trong lĩnh vực này.

Nền tảng ứng dụng có nhiều hình dạng và kích cỡ. Một số mối quan tâm cơ bản phần lớn trừu tượng như IaaS (ví dụ: AWS) hoặc bộ điều phối (ví dụ: Kubernetes). Heroku là một ví dụ tuyệt vời về mô hình này.  Với nó, bạn có thể dễ dàng thực hiện một dự án được viết bằng các ngôn ngữ như Java, PHP hoặc Go và sử dụng một lệnh để triển khai chúng vào sản xuất.

**Defining Application Platforms** **|** **7**

Bên cạnh ứng dụng của bạn còn chạy nhiều dịch vụ nền tảng mà bạn cần phải tự vận hành. Những thứ như thu thập số liệu, dịch vụ dữ liệu và phân phối liên tục (CD). Nó cũng cung cấp cho bạn các công cụ cơ bản để chạy khối lượng công việc có tính khả dụng cao và có thể dễ dàng mở rộng quy mô. Heroku có sử dụng Kubernetes không?  Nó chạy trung tâm dữ liệu của riêng mình hay chạy trên AWS? Ai quan tâm? Đối với người dùng Heroku, những chi tiết này không quan trọng. Điều quan trọng là giao những mối quan tâm này cho nhà cung cấp hoặc nền tảng để cho phép các nhà phát triển dành nhiều thời gian hơn để giải quyết các vấn đề kinh doanh. Cách tiếp cận này không chỉ có ở các dịch vụ đám mây. OpenShift của RedHat tuân theo một mô hình tương tự, trong đó Kubernetes thiên về chi tiết triển khai hơn và các nhà phát triển cũng như người vận hành nền tảng tương tác với một tập hợp các phần tóm tắt ở trên cùng.

Tại sao không dừng lại ở đây?  Nếu các nền tảng như Cloud Foundry, OpenShift và Heroku đã giải quyết được những vấn đề này cho chúng ta thì tại sao phải bận tâm đến Kubernetes?  Một sự đánh đổi lớn đối với nhiều nền tảng ứng dụng dựng sẵn là nhu cầu phải phù hợp với quan điểm của chúng về thế giới. Việc ủy quyền quyền sở hữu hệ thống cơ bản sẽ giảm bớt gánh nặng hoạt động đáng kể cho bạn.  Đồng thời, nếu cách nền tảng tiếp cận các vấn đề như khám phá dịch vụ hoặc quản lý bí mật không đáp ứng các yêu cầu tổ chức của bạn, thì bạn có thể không có quyền kiểm soát cần thiết để giải quyết vấn đề đó. Ngoài ra, còn có khái niệm về nhà cung cấp hoặc sự khóa chặt ý kiến.  Với sự trừu tượng, các ý kiến về cách ứng dụng của bạn nên được kiến trúc, đóng gói và triển khai như thế nào. Điều này có nghĩa là việc chuyển sang hệ thống khác có thể không hề đơn giản. Ví dụ: việc di chuyển khối lượng công việc giữa Google Kubernetes Engine (GKE) và Amazon Elastic Kubernetes Engine (EKS) dễ dàng hơn đáng kể so với giữa EKS và Cloud Foundry.

### Phổ của các phương pháp tiếp cận

Tại thời điểm này, rõ ràng là có một số cách tiếp cận để thiết lập một nền tảng ứng dụng thành công. Chúng ta hãy đưa ra một số giả định lớn nhằm mục đích chứng minh và đánh giá sự cân bằng về mặt lý thuyết giữa các phương pháp tiếp cận. Đối với một công ty bình thường mà chúng tôi làm việc cùng, chẳng hạn như một doanh nghiệp vừa và lớn, Hình 1-3 cho thấy sự đánh giá tùy ý về các phương pháp tiếp cận.

Ở góc phần tư phía dưới bên trái, chúng ta thấy việc triển khai các cụm Kubernetes, việc này đòi hỏi nỗ lực kỹ thuật tương đối thấp, đặc biệt là khi các dịch vụ được quản lý như EKS đang xử lý mặt phẳng điều khiển cho bạn. Mức độ sẵn sàng sản xuất này thấp hơn vì hầu hết các tổ chức sẽ thấy rằng cần phải thực hiện nhiều công việc hơn trên Kubernetes.  Tuy nhiên, có những trường hợp sử dụng, chẳng hạn như các nhóm sử dụng (các) cụm chuyên dụng cho khối lượng công việc của họ, chỉ cần Kubernetes là đủ.

![Hình](/img/p031-5.jpg)

*Hình 1-3. Vô số tùy chọn có sẵn để cung cấp nền tảng ứng dụng cho nhà phát* *triển.*

Ở phía dưới bên phải, chúng tôi có các nền tảng được thiết lập lâu hơn, những nền tảng cung cấp trải nghiệm toàn diện cho nhà phát triển. Cloud Foundry là một ví dụ điển hình về dự án giải quyết được nhiều mối lo ngại về nền tảng ứng dụng. Chạy phần mềm trong Cloud Foundry thiên về việc đảm bảo phần mềm phù hợp với ý kiến của nó.  Mặt khác, Open-Shift, hầu hết đều sẵn sàng cho sản xuất hơn nhiều so với Kubernetes, có nhiều điểm quyết định và cân nhắc hơn về cách bạn thiết lập nó. Sự linh hoạt này là một lợi ích hay một mối phiền toái? Đó là một sự cân nhắc quan trọng đối với bạn. Cuối cùng, ở trên cùng bên phải, chúng tôi đang xây dựng một nền tảng ứng dụng dựa trên Kubernetes. So với những cái khác, điều này chắc chắn đòi hỏi nhiều nỗ lực kỹ thuật nhất, ít nhất là từ góc độ nền tảng. Tuy nhiên, tận dụng khả năng mở rộng của Kubernetes có nghĩa là bạn có thể tạo thứ gì đó phù hợp với nhà phát triển, cơ sở hạ tầng và nhu cầu kinh doanh của mình.

**Defining Application Platforms** **|** **9**

### Điều chỉnh nhu cầu tổ chức của bạn

Thứ còn thiếu trong biểu đồ trong Hình 1-3 là chiều thứ ba, trục z thể hiện cách tiếp cận phù hợp với yêu cầu của bạn. Hãy xem xét một cách trình bày trực quan khác. Hình 1-4 chỉ ra điều này sẽ trông như thế nào khi xem xét sự liên kết nền tảng với nhu cầu của tổ chức.

![Hình](/img/p032-6.jpg)

*Hình 1-4. Sự phức tạp tăng thêm trong việc căn chỉnh các tùy chọn này với nhu cầu* *của tổ chức bạn, trục z.*

Về các yêu cầu, tính năng và hành vi mà bạn mong đợi từ một nền tảng, việc xây dựng một nền tảng hầu như luôn phù hợp nhất. Hoặc ít nhất là có khả năng sắp xếp tốt nhất.  Điều này là do bạn có thể xây dựng bất cứ điều gì!  Nếu bạn muốn triển khai lại Heroku nội bộ, trên Kubernetes, với những điều chỉnh nhỏ về khả năng của nó thì về mặt kỹ thuật là có thể.  Tuy nhiên, chi phí/phần thưởng phải được cân nhắc với các trục khác (x và y). Hãy làm cho bài tập này cụ thể hơn bằng cách xem xét các nhu cầu sau trong nền tảng thế hệ tiếp theo:

- Quy định yêu cầu bạn phải chạy chủ yếu tại chỗ
- Cần hỗ trợ nhóm baremetal cùng với trung tâm dữ liệu hỗ trợ vSphere của bạn
- Muốn hỗ trợ nhu cầu ngày càng tăng của các nhà phát triển trong việc đóng gói ứng dụng trong vùng chứa
- Cần các cách để xây dựng cơ chế API tự phục vụ giúp bạn tránh xa việc cung cấp cơ sở hạ tầng “dựa trên vé”
- Muốn đảm bảo các API mà bạn đang xây dựng không phụ thuộc vào nhà cung cấp và sẽ không gây ra tình trạng khóa vì trước đây bạn đã phải tốn hàng triệu đô la để di chuyển khỏi các loại hệ thống này
- Sẵn sàng hỗ trợ doanh nghiệp trả phí cho nhiều loại sản phẩm trong ngăn xếp, nhưng không sẵn sàng cam kết với các mô hình trong đó toàn bộ ngăn xếp được cấp phép cho mỗi nút, lõi hoặc phiên bản ứng dụng

Chúng ta phải hiểu sự trưởng thành về kỹ thuật của mình, mong muốn xây dựng và trao quyền cho các nhóm cũng như các nguồn lực sẵn có để xác định xem việc xây dựng nền tảng ứng dụng có phải là một công việc hợp lý hay không.

## Tóm tắt nền tảng ứng dụng

Phải thừa nhận rằng những gì tạo nên một nền tảng ứng dụng vẫn còn khá mờ mịt.  Chúng tôi đã tập trung vào nhiều nền tảng khác nhau mà chúng tôi tin rằng sẽ mang lại trải nghiệm cho các nhóm vượt xa việc chỉ điều phối khối lượng công việc. Chúng tôi cũng đã nói rõ rằng Kubernetes có thể được tùy chỉnh và mở rộng để đạt được kết quả tương tự.  Bằng cách nâng cao suy nghĩ của chúng tôi ngoài “Làm cách nào để có được Kubernetes” vào các mối quan tâm như “Quy trình làm việc hiện tại của nhà phát triển, điểm yếu và mong muốn là gì?” các nhóm nền tảng và cơ sở hạ tầng sẽ thành công hơn với những gì họ xây dựng. Chúng tôi cho rằng, khi tập trung vào vấn đề thứ hai, bạn có nhiều khả năng vạch ra một lộ trình phù hợp để sản xuất và đạt được sự chấp nhận không hề tầm thường.  Cuối cùng, chúng tôi muốn đáp ứng các yêu cầu về cơ sở hạ tầng, bảo mật và nhà phát triển để đảm bảo khách hàng của chúng tôi—thường là các nhà phát triển—được cung cấp giải pháp đáp ứng nhu cầu của họ. Thông thường, chúng tôi không muốn chỉ cung cấp một công cụ “mạnh mẽ” mà mọi nhà phát triển phải xây dựng nền tảng của riêng họ trên đó, như được mô tả một cách hài hước trong Hình 1-5.

![Hình](/img/p033-7.jpg)

*Hình 1-5. Khi các nhà phát triển mong muốn có được trải nghiệm hoàn thiện (ví dụ: một* *chiếc ô tô có thể lái được), đừng mong đợi một động cơ không có khung, bánh xe, v.v. là* *đủ.*

**Defining Application Platforms** **|** **11**

## Xây dựng nền tảng ứng dụng trên Kubernetes

Bây giờ chúng tôi đã xác định Kubernetes là một mảnh ghép trên con đường sản xuất của chúng tôi. Với điều này, sẽ là hợp lý khi tự hỏi “Không phải Kubernetes chỉ thiếu thứ gì đó sao?” Nguyên tắc “làm cho mỗi chương trình làm tốt một việc” của triết lý Unix là khát vọng hấp dẫn đối với dự án Kubernetes.  Chúng tôi tin rằng những tính năng tốt nhất của nó phần lớn là những tính năng mà nó không có! Đặc biệt là sau khi bị đốt cháy bởi các nền tảng phù hợp với tất cả mọi người cố gắng giải quyết các vấn đề của thế giới cho bạn.  Kubernetes đã tập trung xuất sắc vào việc trở thành một nhà điều phối tuyệt vời đồng thời xác định các giao diện rõ ràng về cách nó có thể được xây dựng dựa trên đó. Điều này có thể được ví như nền tảng của một ngôi nhà.

Một nền tảng tốt phải có cấu trúc vững chắc, có thể được xây dựng bên trên và cung cấp các giao diện thích hợp để định tuyến các tiện ích đến từng hộ gia đình. Mặc dù quan trọng nhưng chỉ riêng nền tảng hiếm khi là nơi có thể sinh sống được cho các ứng dụng của chúng ta. Thông thường, chúng ta cần một số dạng nhà để tồn tại trên nền móng. Trước khi thảo luận về việc *xây dựng* trên nền tảng như Kubernetes, hãy xem xét một căn hộ được trang bị sẵn nội thất như trong Hình 1-6.

![Hình](/img/p034-8.jpg)

*Hình 1-6. Một căn hộ đã sẵn sàng dọn vào ở. Tương tự như nền tảng là một tùy chọn* *dịch vụ như Heroku. Minh họa của Jessica Appelbaum.*

Tùy chọn này, tương tự như các ví dụ của chúng tôi như Heroku, có thể sử dụng được mà không cần phải làm gì thêm. Chắc chắn có cơ hội để tùy chỉnh trải nghiệm bên trong; tuy nhiên, nhiều mối quan tâm đã được giải quyết cho chúng tôi. Miễn là chúng ta cảm thấy thoải mái với giá thuê và sẵn sàng tuân theo những quan điểm không thể thương lượng bên trong, chúng ta có thể thành công ngay ngày đầu tiên.

Quay trở lại Kubernetes, thứ mà chúng ta đã ví như một nền móng, giờ đây chúng ta có thể tìm cách xây dựng ngôi nhà có thể ở được trên đó, như được mô tả trong Hình 1-7.

![Hình](/img/p035-9.jpg)

*Hình 1-7. Xây dựng một ngôi nhà. Tương tự như việc thiết lập một nền tảng ứng* *dụng mà Kubernetes làm nền tảng. Minh họa của Jessica Appelbaum.*

Với chi phí lập kế hoạch, kỹ thuật và bảo trì, chúng tôi có thể xây dựng các nền tảng vượt trội để chạy khối lượng công việc trong toàn tổ chức. Điều này có nghĩa là chúng tôi hoàn toàn kiểm soát được mọi yếu tố ở đầu ra. Ngôi nhà có thể và nên được điều chỉnh theo nhu cầu của người thuê nhà trong tương lai (ứng dụng của chúng tôi). Bây giờ chúng ta hãy chia nhỏ các lớp khác nhau và những cân nhắc để biến điều này thành hiện thực. **Bắt đầu từ dưới cùng** Đầu tiên chúng ta phải bắt đầu từ phần dưới cùng, bao gồm công nghệ mà Kubernetes dự kiến sẽ chạy. Đây thường là trung tâm dữ liệu hoặc nhà cung cấp đám mây, cung cấp dịch vụ tính toán, lưu trữ và kết nối mạng.  Sau khi được thiết lập, Kubernetes có thể được khởi động lên trên. Trong vòng vài phút, bạn có thể có các cụm hoạt động trên cơ sở hạ tầng cơ bản. Có một số phương pháp khởi động Kubernetes và chúng tôi sẽ trình bày chi tiết về chúng trong Chương 2.

Từ quan điểm các cụm Kubernetes hiện có, tiếp theo chúng ta cần xem xét luồng khái niệm để xác định những gì chúng ta nên xây dựng trên đó. Các điểm nối quan trọng được thể hiện trong Hình 1-8.

**Building Application Platforms on Kubernetes** **|** **13**

![Hình](/img/p036-10.jpg)

*Hình 1-8. Một quy trình mà nhóm của chúng tôi có thể trải qua trong quá* *trình sản xuất với Kubernetes.*

Từ quan điểm Kubernetes hiện có, bạn có thể mong đợi sẽ nhanh chóng nhận được các câu hỏi như:

• “Làm cách nào để đảm bảo lưu lượng tải từ khối lượng công việc này đến khối lượng công việc khác được mã hóa hoàn toàn?”

- “Làm cách nào để đảm bảo lưu lượng truy cập đi qua cổng đảm bảo CIDR nguồn nhất quán?”
- “Làm cách nào để cung cấp bảng thông tin và theo dõi tự phục vụ cho các ứng dụng?”
- “Làm cách nào để tôi cho phép các nhà phát triển tham gia mà không phải lo lắng về việc họ sẽ trở thành chuyên gia Kubernetes?”

Danh sách này có thể là vô tận. Chúng tôi thường có nhiệm vụ xác định yêu cầu nào cần giải quyết ở cấp độ nền tảng và yêu cầu nào cần giải quyết ở cấp độ ứng dụng. Chìa khóa ở đây là hiểu sâu sắc các quy trình làm việc hiện tại để đảm bảo những gì chúng tôi xây dựng phù hợp với kỳ vọng hiện tại. Nếu chúng tôi không thể đáp ứng được bộ tính năng đó thì nó sẽ có tác động gì đến các nhóm phát triển? Tiếp theo, chúng ta có thể bắt đầu xây dựng nền tảng trên Kubernetes. Khi làm như vậy, điều quan trọng là chúng tôi phải kết hợp với các nhóm phát triển sẵn sàng tham gia sớm và hiểu rõ kinh nghiệm để đưa ra quyết định sáng suốt dựa trên phản hồi nhanh chóng. Sau khi đến nơi sản xuất, dòng chảy này sẽ không dừng lại.  Các nhóm nền tảng không nên mong đợi những gì được phân phối sẽ là một môi trường tĩnh mà các nhà phát triển sẽ sử dụng trong nhiều thập kỷ. Để thành công, chúng tôi phải liên tục phối hợp với các nhóm phát triển của mình để hiểu đâu là vấn đề hoặc các tính năng tiềm ẩn còn thiếu có thể tăng tốc độ phát triển. Một nơi tốt để bắt đầu là xem xét mức độ tương tác với Kubernetes mà chúng ta nên mong đợi từ các nhà phát triển của mình. Đây là ý tưởng về việc chúng ta nên trừu tượng nhiều hay ít.

## Phổ trừu tượng

Trước đây, chúng ta đã từng nghe những câu như “Nếu nhà phát triển ứng dụng của bạn biết họ đang sử dụng Kubernetes thì bạn đã thất bại!” Đây có thể là một cách hay để xem xét sự tương tác với Kubernetes, đặc biệt nếu bạn đang xây dựng các sản phẩm hoặc dịch vụ mà công nghệ điều phối cơ bản là vô nghĩa đối với người dùng cuối.  Có lẽ bạn đang xây dựng một hệ thống quản lý cơ sở dữ liệu (DBMS) hỗ trợ nhiều công nghệ cơ sở dữ liệu. Cho dù các phân đoạn hay phiên bản của cơ sở dữ liệu chạy qua Kubernetes, Bosh hay Mesos có lẽ không quan trọng đối với các nhà phát triển của bạn!  Tuy nhiên, việc đưa triết lý này từ một dòng tweet vào tiêu chí thành công của nhóm bạn là một điều nguy hiểm. Khi chúng tôi xếp các phần lên trên Kubernetes và xây dựng các dịch vụ nền tảng để phục vụ khách hàng tốt hơn, chúng tôi sẽ phải đối mặt với nhiều điểm quyết định để xác định hình thức trừu tượng phù hợp. Hình 1-9 cung cấp một hình dung về quang phổ này.

![Hình](/img/p037-11.jpg)

*Hình 1-9. Các đầu khác nhau của quang phổ. Bắt đầu bằng việc cung cấp cho mỗi* *nhóm cụm Kubernetes riêng để tách Kubernetes hoàn toàn khỏi người dùng của* *bạn, thông qua việc cung cấp nền tảng dưới dạng dịch vụ (PaaS).*

Đây có thể là một câu hỏi khiến các nhóm nền tảng phải trăn trở hàng đêm. Có rất nhiều giá trị trong việc cung cấp những điều trừu tượng. Các dự án như Cloud Foundry cung cấp trải nghiệm hoàn chỉnh cho nhà phát triển—một ví dụ là trong bối cảnh của một `cf push` duy nhất, chúng tôi có thể lấy một ứng dụng, xây dựng, triển khai và phân phối lưu lượng sản xuất. Với mục tiêu và trải nghiệm này là trọng tâm chính, khi Cloud Foundry tăng cường hỗ trợ chạy trên Kubernetes, chúng tôi hy vọng sẽ thấy quá trình chuyển đổi này giống như một chi tiết triển khai hơn là một thay đổi trong bộ tính năng. Một mô hình khác mà chúng tôi thấy là mong muốn cung cấp nhiều hơn Kubernetes tại một công ty, nhưng không buộc các nhà phát triển phải lựa chọn rõ ràng giữa các công nghệ.  Ví dụ: một số công ty có dấu chân Mesos cùng với dấu chân Kubernetes.  Sau đó, họ xây dựng một bản tóm tắt cho phép lựa chọn minh bạch nơi đặt khối lượng công việc mà không đặt trách nhiệm đó lên các nhà phát triển ứng dụng. Nó cũng ngăn cản họ bị khóa công nghệ. Sự đánh đổi của cách tiếp cận này bao gồm việc xây dựng các khái niệm trừu tượng trên hai hệ thống hoạt động khác nhau. Điều này đòi hỏi nỗ lực kỹ thuật đáng kể và sự trưởng thành. Ngoài ra, trong khi các nhà phát triển được giảm bớt gánh nặng xung quanh việc biết cách tương tác với Kubernetes hoặc Mesos, thay vào đó, họ cần hiểu cách sử dụng một hệ thống trừu tượng dành riêng cho công ty. Trong kỷ nguyên hiện đại của nguồn mở, các nhà phát triển từ khắp nơi ít hào hứng hơn với các hệ thống học tập không chuyển đổi giữa các tổ chức.  Cuối cùng, một cạm bẫy mà chúng tôi đã thấy là nỗi ám ảnh về tính trừu tượng khiến không thể bộc lộ các tính năng chính của Kubernetes.

**Building Application Platforms on Kubernetes** **|** **15**

Theo thời gian, điều này có thể trở thành một trò chơi mèo vờn chuột khi cố gắng theo kịp dự án và có khả năng làm cho sự trừu tượng của bạn trở nên phức tạp như hệ thống mà nó đang trừu tượng hóa.

Ở đầu bên kia của quang phổ là các nhóm nền tảng mong muốn cung cấp các cụm tự phục vụ cho các nhóm phát triển. Đây cũng có thể là một mô hình tuyệt vời. Nó đặt trách nhiệm về sự trưởng thành của Kubernetes lên các nhóm phát triển. Họ có hiểu cách thức hoạt động của các API Triển khai, Bản sao, Nhóm, Dịch vụ và Ingress không?  Họ có hiểu biết về việc thiết lập Millicpus và cách thức hoạt động của việc sử dụng quá nhiều tài nguyên không? Họ có biết cách đảm bảo rằng khối lượng công việc được định cấu hình với nhiều bản sao luôn được lên lịch trên các nút khác nhau không?  Nếu có, đây là cơ hội hoàn hảo để tránh kỹ thuật quá mức một nền tảng ứng dụng và thay vào đó hãy để các nhóm ứng dụng xử lý nó từ lớp Kubernetes trở lên.

Mô hình nhóm phát triển sở hữu cụm riêng của họ ít phổ biến hơn một chút. Ngay cả với một nhóm người có nền tảng Kubernetes, họ khó có thể muốn dành thời gian cho các tính năng vận chuyển để xác định cách quản lý vòng đời của cụm Kubernetes khi đến lúc nâng cấp. Có rất nhiều quyền lực trong tất cả các nút mà Kubernetes thể hiện, nhưng đối với nhiều nhóm phát triển, việc mong đợi họ trở thành chuyên gia Kubernetes về phần mềm vận chuyển là không thực tế. Như bạn sẽ thấy trong các chương tiếp theo, sự trừu tượng hóa không nhất thiết phải là một quyết định nhị phân. Ở nhiều điểm khác nhau, chúng tôi sẽ có thể đưa ra quyết định sáng suốt về việc ý nghĩa của sự trừu tượng. Chúng tôi sẽ xác định nơi chúng tôi có thể cung cấp cho các nhà phát triển mức độ linh hoạt phù hợp trong khi vẫn hợp lý hóa khả năng hoàn thành công việc của họ. **Xác định dịch vụ nền tảng** Khi xây dựng trên Kubernetes, quyết định quan trọng là những tính năng nào sẽ được tích hợp vào nền tảng liên quan đến việc giải quyết ở cấp ứng dụng.  Nói chung đây là điều cần được đánh giá theo từng trường hợp cụ thể. Ví dụ: giả sử mọi dịch vụ vi mô Java đều triển khai một thư viện hỗ trợ TLS (mTLS) lẫn nhau giữa các dịch vụ. Điều này cung cấp cho ứng dụng một cấu trúc để nhận dạng khối lượng công việc và mã hóa dữ liệu qua mạng. Với tư cách là nhóm nền tảng, chúng tôi cần hiểu sâu sắc cách sử dụng này để xác định xem liệu đó có phải là thứ chúng tôi nên cung cấp hoặc triển khai ở cấp độ nền tảng hay không. Nhiều nhóm tìm cách giải quyết vấn đề này bằng cách triển khai một công nghệ được gọi là lưới dịch vụ vào cụm. Một bài tập về sự đánh đổi sẽ tiết lộ những cân nhắc sau đây.

Ưu điểm của việc giới thiệu lưới dịch vụ:

- Các ứng dụng Java không còn cần phải đóng gói các thư viện để hỗ trợ mTLS nữa.
- Các ứng dụng không phải Java có thể tham gia vào cùng một hệ thống mTLS/mã hóa.
- Giảm độ phức tạp cho các nhóm ứng dụng để giải quyết.

Nhược điểm của việc giới thiệu lưới dịch vụ:

- Chạy một lưới dịch vụ không phải là một nhiệm vụ tầm thường. Nó là một hệ thống phân tán khác có độ phức tạp trong vận hành.
- Lưới dịch vụ thường giới thiệu các tính năng vượt xa nhận dạng và mã hóa.
- API nhận dạng của lưới có thể không tích hợp với cùng hệ thống phụ trợ như các ứng dụng hiện có sử dụng.

Cân nhắc những ưu và nhược điểm này, chúng ta có thể đi đến kết luận xem liệu việc giải quyết vấn đề này ở cấp độ nền tảng có đáng nỗ lực hay không. Điều quan trọng là chúng tôi không cần và không nên cố gắng giải quyết mọi mối lo ngại về ứng dụng trong nền tảng mới của mình.  Đây là một hành động cân bằng khác cần cân nhắc khi bạn đọc qua nhiều chương trong cuốn sách này. Một số đề xuất, phương pháp hay nhất và hướng dẫn sẽ được chia sẻ, nhưng giống như bất kỳ điều gì khác, bạn nên đánh giá từng đề xuất dựa trên mức độ ưu tiên của nhu cầu kinh doanh của mình.

### Các khối xây dựng

Hãy kết thúc chương này bằng cách xác định cụ thể các khối xây dựng chính mà bạn sẽ có sẵn khi xây dựng nền tảng.  Điều này bao gồm mọi thứ từ các thành phần nền tảng đến các dịch vụ nền tảng tùy chọn mà bạn có thể muốn triển khai.

Các thành phần trong Hình 1-10 có tầm quan trọng khác nhau đối với các đối tượng khác nhau.

![Hình](/img/p039-12.jpg)

*Hình 1-10. Nhiều khối xây dựng chính liên quan đến việc thiết lập nền tảng ứng* *dụng.*

**Building Application Platforms on Kubernetes** **|** **17**

Một số thành phần như mạng vùng chứa và thời gian chạy vùng chứa là bắt buộc đối với mọi cụm, vì cụm Kubernetes không thể chạy khối lượng công việc hoặc cho phép chúng giao tiếp sẽ không thành công lắm. Bạn có thể thấy một số thành phần có sự khác biệt trong việc liệu chúng có nên được triển khai hay không.  Ví dụ: quản lý bí mật có thể không phải là dịch vụ nền tảng mà bạn dự định triển khai nếu ứng dụng đã nhận được bí mật từ giải pháp quản lý bí mật bên ngoài.

Một số lĩnh vực, chẳng hạn như an ninh, rõ ràng bị thiếu trong Hình 1-10.  Điều này là do bảo mật không phải là một tính năng mà là kết quả của cách bạn triển khai mọi thứ từ lớp IAAS trở lên. Hãy cùng khám phá những lĩnh vực chính này ở mức độ cao hơn với sự hiểu biết rằng chúng ta sẽ đi sâu hơn vào chúng trong suốt cuốn sách này.

**IAAS/trung tâm dữ liệu và Kubernetes** IAAS/datacenter và Kubernetes tạo thành lớp nền tảng mà chúng tôi đã nhắc đến nhiều lần trong chương này. Chúng tôi không có ý tầm thường hóa lớp này vì tính ổn định của nó sẽ tương quan trực tiếp với nền tảng của chúng tôi. Tuy nhiên, trong môi trường hiện đại, chúng tôi dành ít thời gian hơn để xác định kiến trúc của các giá đỡ để hỗ trợ Kubernetes và dành nhiều thời gian hơn để quyết định giữa nhiều tùy chọn triển khai và cấu trúc liên kết khác nhau.  Về cơ bản, chúng tôi cần đánh giá cách chúng tôi sẽ cung cấp và cung cấp các cụm Kubernetes có sẵn.

**Thời gian chạy vùng chứa** Thời gian chạy vùng chứa sẽ tạo điều kiện thuận lợi cho việc quản lý vòng đời khối lượng công việc của chúng tôi trên mỗi máy chủ. Điều này thường được triển khai bằng cách sử dụng công nghệ có thể quản lý các vùng chứa, chẳng hạn như CRI-O, containerd và Docker. Khả năng lựa chọn giữa các cách triển khai khác nhau này là nhờ Giao diện thời gian chạy vùng chứa (CRI). Cùng với những ví dụ phổ biến này, còn có các thời gian chạy chuyên dụng hỗ trợ các yêu cầu riêng biệt, chẳng hạn như mong muốn chạy khối lượng công việc trong micro-vm.

### Mạng container

Lựa chọn mạng container của chúng tôi thường sẽ giải quyết vấn đề quản lý địa chỉ IP (IPAM) của khối lượng công việc và giao thức định tuyến để tạo điều kiện liên lạc. Các lựa chọn công nghệ phổ biến bao gồm Calico hoặc Cilium, nhờ Giao diện mạng container (CNI).  Bằng cách cắm công nghệ mạng container vào cụm, kubelet có thể yêu cầu địa chỉ IP cho khối lượng công việc mà nó khởi động. Một số plug-in còn tiến xa hơn nữa khi triển khai tính năng trừu tượng hóa dịch vụ trên mạng Pod.

### Tích hợp bộ nhớ

Tích hợp lưu trữ bao gồm những gì chúng tôi làm khi bộ lưu trữ trên đĩa trên máy chủ không cắt được. Trong Kubernetes hiện đại, ngày càng có nhiều tổ chức chuyển khối lượng công việc có trạng thái đến cụm của họ. Những khối lượng công việc này đòi hỏi mức độ chắc chắn nhất định rằng trạng thái sẽ có khả năng phục hồi khi ứng dụng bị lỗi hoặc các sự kiện lên lịch lại. Lưu trữ có thể được cung cấp bởi các hệ thống phổ biến như vSAN, EBS, Ceph, v.v.  Khả năng lựa chọn giữa các chương trình phụ trợ khác nhau được hỗ trợ bởi Giao diện lưu trữ vùng chứa (CSI). Tương tự như CNI và CRI, chúng tôi có thể triển khai một phần bổ trợ vào cụm của mình để hiểu cách đáp ứng nhu cầu lưu trữ mà ứng dụng yêu cầu.

**Định tuyến dịch vụ** Định tuyến dịch vụ là việc hỗ trợ lưu lượng truy cập đến và đi từ khối lượng công việc chúng tôi chạy trong Kubernetes. Kubernetes cung cấp API dịch vụ, nhưng đây thường là bước đệm để hỗ trợ các khả năng định tuyến giàu tính năng hơn. Định tuyến dịch vụ được xây dựng trên mạng vùng chứa và tạo ra các tính năng cấp cao hơn như định tuyến lớp 7, mô hình lưu lượng truy cập, v.v.  Nhiều khi những điều này được thực hiện bằng cách sử dụng công nghệ gọi là bộ điều khiển Ingress.  Ở khía cạnh sâu hơn của định tuyến dịch vụ có nhiều loại lưới dịch vụ. Công nghệ này có đầy đủ các cơ chế như mTLS dịch vụ đến dịch vụ, khả năng quan sát và hỗ trợ các cơ chế ứng dụng như ngắt mạch.

### Quản lý bí mật

Quản lý bí mật bao gồm việc quản lý và phân phối dữ liệu nhạy cảm cần thiết cho khối lượng công việc. Kubernetes cung cấp API bí mật để có thể tương tác với dữ liệu nhạy cảm. Tuy nhiên, ngay từ đầu, nhiều cụm không có khả năng mã hóa và quản lý bí mật đủ mạnh như một số doanh nghiệp yêu cầu. Đây phần lớn là cuộc trò chuyện xoay quanh vấn đề phòng thủ theo chiều sâu.  Ở mức độ đơn giản, chúng ta có thể đảm bảo dữ liệu được mã hóa trước khi nó được lưu trữ (mã hóa ở trạng thái lưu trữ).  Ở cấp độ nâng cao hơn, chúng tôi có thể cung cấp khả năng tích hợp với nhiều công nghệ khác nhau tập trung vào quản lý bí mật, chẳng hạn như Vault hoặc Cyberark.

**Danh tính** Danh tính bao gồm việc xác thực con người và khối lượng công việc. Câu hỏi ban đầu phổ biến của quản trị viên cụm là cách xác thực người dùng dựa trên hệ thống như LDAP hoặc hệ thống IAM của nhà cung cấp đám mây.  Ngoài con người, khối lượng công việc có thể muốn tự nhận dạng để hỗ trợ các mô hình mạng không tin cậy trong đó việc mạo danh khối lượng công việc khó khăn hơn nhiều.  Điều này có thể được hỗ trợ bằng cách tích hợp nhà cung cấp danh tính và sử dụng các cơ chế như mTLS để xác minh khối lượng công việc.

**Building Application Platforms on Kubernetes** **|** **19**

### Kiểm soát ủy quyền/tiếp nhận

Ủy quyền là bước tiếp theo sau khi chúng tôi có thể xác minh danh tính của con người hoặc khối lượng công việc. Khi người dùng hoặc khối lượng công việc tương tác với máy chủ API, làm cách nào để chúng tôi cấp hoặc từ chối quyền truy cập của họ vào tài nguyên? Kubernetes cung cấp tính năng RBAC với các điều khiển ở cấp độ tài nguyên/động từ, nhưng còn logic tùy chỉnh dành riêng cho ủy quyền trong tổ chức của chúng ta thì sao? Kiểm soát truy cập là nơi chúng ta có thể tiến thêm một bước nữa bằng cách xây dựng logic xác thực có thể đơn giản như xem qua danh sách quy tắc tĩnh để gọi động các hệ thống khác để xác định phản hồi ủy quyền chính xác.

**Chuỗi cung ứng phần mềm** Chuỗi cung ứng phần mềm bao gồm toàn bộ vòng đời của việc đưa phần mềm từ mã nguồn vào thời gian chạy. Điều này liên quan đến những mối quan tâm chung xung quanh việc tích hợp liên tục (CI) và phân phối liên tục (CD).  Nhiều khi, điểm tương tác chính của nhà phát triển là quy trình họ thiết lập trong các hệ thống này.  Để hệ thống CI/CD hoạt động tốt với Kubernetes có thể là điều tối quan trọng đối với sự thành công của nền tảng của bạn. Ngoài CI/CD còn có những lo ngại xung quanh việc lưu trữ các thành phần lạ, độ an toàn của chúng từ quan điểm dễ bị tổn thương và đảm bảo tính toàn vẹn của hình ảnh sẽ được chạy trong cụm của bạn.

**Khả năng quan sát** Khả năng quan sát là thuật ngữ chung cho tất cả những thứ giúp chúng ta hiểu được điều gì đang xảy ra với các cụm của chúng ta. Điều này bao gồm ở lớp hệ thống và ứng dụng. Thông thường, chúng tôi nghĩ đến khả năng quan sát được bao gồm ba lĩnh vực chính. Đây là nhật ký, số liệu và theo dõi. Việc ghi nhật ký thường liên quan đến việc chuyển tiếp dữ liệu nhật ký từ khối lượng công việc trên máy chủ sang hệ thống phụ trợ đích. Từ hệ thống này, chúng tôi có thể tổng hợp và phân tích nhật ký một cách dễ dàng. Số liệu liên quan đến việc thu thập dữ liệu đại diện cho một số trạng thái tại một thời điểm. Chúng tôi thường tổng hợp hoặc trích xuất dữ liệu này vào một số hệ thống để phân tích. Việc theo dõi phần lớn đã trở nên phổ biến do nhu cầu hiểu rõ sự tương tác giữa các dịch vụ khác nhau tạo nên ngăn xếp ứng dụng của chúng tôi. Khi dữ liệu theo dõi được thu thập, nó có thể được đưa lên một hệ thống tổng hợp trong đó thời gian tồn tại của yêu cầu hoặc phản hồi được hiển thị thông qua một số dạng ngữ cảnh hoặc ID tương quan.

**Tóm tắt của nhà phát triển** Bản tóm tắt dành cho nhà phát triển là các công cụ và dịch vụ nền tảng mà chúng tôi đưa ra để giúp các nhà phát triển thành công trên nền tảng của chúng tôi.  Như đã thảo luận trước đó, các phương pháp trừu tượng tồn tại trên một quang phổ. Một số tổ chức sẽ chọn cách hoàn toàn minh bạch việc sử dụng Kubernetes đối với các nhóm phát triển. Các cửa hàng khác sẽ chọn đưa ra nhiều nút bấm mạnh mẽ mà Kubernetes cung cấp và mang lại sự linh hoạt đáng kể cho mọi nhà phát triển.  Các giải pháp cũng có xu hướng tập trung vào trải nghiệm làm quen của nhà phát triển, đảm bảo họ có thể được cấp quyền truy cập và kiểm soát an toàn môi trường mà họ có thể sử dụng trên nền tảng.

## Tóm tắt

Trong chương này, chúng ta đã khám phá các ý tưởng mở rộng Kubernetes, nền tảng ứng dụng và thậm chí xây dựng nền tảng ứng dụng trên Kubernetes. Hy vọng rằng điều này đã giúp bạn suy nghĩ về nhiều lĩnh vực khác nhau mà bạn có thể tham gia để hiểu rõ hơn cách xây dựng dựa trên bộ điều phối khối lượng công việc tuyệt vời này. Trong phần còn lại của cuốn sách, chúng tôi sẽ đi sâu vào các lĩnh vực chính này và cung cấp cái nhìn sâu sắc, giai thoại và đề xuất sẽ giúp xây dựng thêm quan điểm của bạn về việc xây dựng nền tảng. Hãy bắt tay vào con đường sản xuất này!

